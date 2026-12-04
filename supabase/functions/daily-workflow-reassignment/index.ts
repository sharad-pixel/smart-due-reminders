import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

import { isAuthorizedCronRequest, unauthorizedResponse } from '../_shared/cronAuth.ts';
import { chunkArray } from '../_shared/syncBatching.ts';
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (!(await isAuthorizedCronRequest(req))) {
    return unauthorizedResponse(corsHeaders);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('[DAILY-WORKFLOW-REASSIGNMENT] Starting daily reassignment process');

    const openInvoices: Array<{ id: string; user_id: string; due_date: string; status: string; aging_bucket: string | null }> = [];
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await supabase.from('invoices')
        .select('id, user_id, due_date, status, aging_bucket')
        .in('status', ['Open', 'InPaymentPlan', 'PartiallyPaid'])
        .order('id').range(offset, offset + 499);
      if (error) throw error;
      openInvoices.push(...(data || []));
      if (!data || data.length < 500) break;
    }
    console.log(`[DAILY-WORKFLOW-REASSIGNMENT] Found ${openInvoices.length} invoices to process`);

    // Bulk-fetch existing active workflows (at most 1 per invoice via partial unique index)
    const activeWorkflowByInvoice = new Map<string, { id: string }>();
    for (const idBatch of chunkArray(openInvoices.map((i) => i.id), 500)) {
      const { data: activeRows, error: wfErr } = await supabase
        .from('ai_workflows')
        .select('id, invoice_id')
        .eq('is_active', true)
        .in('invoice_id', idBatch);
      if (wfErr) throw wfErr;
      for (const row of activeRows || []) {
        activeWorkflowByInvoice.set(row.invoice_id, { id: row.id });
      }
    }

    const workflowCache = new Map<string, { id: string; cadenceDays: number[] } | null>();

    let reassignedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    const workflowsToInsert: Array<{
      invoice_id: string;
      user_id: string;
      is_active: boolean;
      cadence_days: number[];
      tone: string;
    }> = [];

    // Process each invoice
    for (const invoice of openInvoices) {
      try {
        // Calculate current aging bucket
        const rawDaysPastDue = Math.ceil(
          (Date.now() - new Date(invoice.due_date).getTime()) / (1000 * 60 * 60 * 24)
        );
        const daysPastDue = Math.max(0, rawDaysPastDue);

        let agingBucket: string;
        if (rawDaysPastDue <= 0) {
          agingBucket = 'current';
        } else if (daysPastDue <= 30) {
          agingBucket = 'dpd_1_30';
        } else if (daysPastDue <= 60) {
          agingBucket = 'dpd_31_60';
        } else if (daysPastDue <= 90) {
          agingBucket = 'dpd_61_90';
        } else if (daysPastDue <= 120) {
          agingBucket = 'dpd_91_120';
        } else if (daysPastDue <= 150) {
          agingBucket = 'dpd_121_150';
        } else {
          agingBucket = 'dpd_150_plus';
        }

        const bucketChanged = invoice.aging_bucket !== agingBucket;
        if (bucketChanged) {
          const { error: agingError } = await supabase
            .from('invoices')
            .update({ 
              aging_bucket: agingBucket,
              bucket_entered_at: new Date().toISOString()
            })
            .eq('id', invoice.id);
          if (agingError) throw agingError;
          console.log(`[DAILY-WORKFLOW-REASSIGNMENT] Updated invoice ${invoice.id} aging_bucket from ${invoice.aging_bucket} to ${agingBucket}`);
        }

        if (agingBucket === 'current') {
          skippedCount++;
          continue;
        }

        const cacheKey = `${invoice.user_id}:${agingBucket}`;
        if (!workflowCache.has(cacheKey)) {
          const { data: workflow, error: workflowError } = await supabase
            .from('collection_workflows')
            .select('id, aging_bucket, collection_workflow_steps(day_offset, step_order)')
            .eq('aging_bucket', agingBucket)
            .eq('is_active', true)
            .or(`user_id.eq.${invoice.user_id},user_id.is.null`)
            .order('user_id', { ascending: false, nullsFirst: false })
            .limit(1)
            .maybeSingle();

          if (workflowError) {
            console.error(`[DAILY-WORKFLOW-REASSIGNMENT] Error finding workflow for invoice ${invoice.id}:`, workflowError);
            errorCount++;
            continue;
          }

          if (!workflow) {
            workflowCache.set(cacheKey, null);
          } else {
            const steps = (workflow.collection_workflow_steps as Array<{ day_offset: number; step_order: number }>) || [];
            const cadenceDays = steps
              .sort((a, b) => a.step_order - b.step_order)
              .map((s) => s.day_offset);
            workflowCache.set(cacheKey, {
              id: workflow.id,
              cadenceDays: cadenceDays.length > 0 ? cadenceDays : [0, 3, 7, 14, 21],
            });
          }
        }

        const workflow = workflowCache.get(cacheKey);
        if (!workflow) {
          skippedCount++;
          continue;
        }

        const activeWorkflow = activeWorkflowByInvoice.get(invoice.id);

        if (!activeWorkflow) {
          workflowsToInsert.push({
            invoice_id: invoice.id,
            user_id: invoice.user_id,
            is_active: true,
            cadence_days: workflow.cadenceDays,
            tone: 'friendly',
          });
        } else if (bucketChanged) {
          // Update existing active workflow in place instead of creating duplicate rows
          const { error: updateError } = await supabase
            .from('ai_workflows')
            .update({
              cadence_days: workflow.cadenceDays,
              updated_at: new Date().toISOString(),
            })
            .eq('id', activeWorkflow.id);

          if (updateError) {
            console.error(`[DAILY-WORKFLOW-REASSIGNMENT] Error updating workflow for invoice ${invoice.id}:`, updateError);
            errorCount++;
          } else {
            console.log(`[DAILY-WORKFLOW-REASSIGNMENT] Reassigned invoice ${invoice.id} to bucket ${agingBucket}`);
            reassignedCount++;
          }
        } else {
          skippedCount++;
        }
      } catch (error) {
        console.error(`[DAILY-WORKFLOW-REASSIGNMENT] Error processing invoice ${invoice.id}:`, error);
        errorCount++;
      }
    }

    for (const batch of chunkArray(workflowsToInsert, 100)) {
      const { error: batchErr } = await supabase.from('ai_workflows').insert(batch);
      if (!batchErr) {
        reassignedCount += batch.length;
      } else if (batchErr.code === '23505') {
        for (const row of batch) {
          const { error: rowErr } = await supabase.from('ai_workflows').insert(row);
          if (!rowErr) reassignedCount++;
          else if (rowErr.code !== '23505') errorCount++;
        }
      } else {
        errorCount += batch.length;
      }
    }

    const summary = {
      totalProcessed: openInvoices.length,
      reassigned: reassignedCount,
      skipped: skippedCount,
      errors: errorCount,
    };

    console.log('[DAILY-WORKFLOW-REASSIGNMENT] Process completed:', summary);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Daily workflow reassignment completed',
        summary,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('[DAILY-WORKFLOW-REASSIGNMENT] Fatal error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});