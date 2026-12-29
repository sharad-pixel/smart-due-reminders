export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      account_users: {
        Row: {
          accepted_at: string | null
          account_id: string
          created_at: string
          disabled_at: string | null
          email: string | null
          id: string
          invite_expires_at: string | null
          invite_token: string | null
          invited_at: string
          is_owner: boolean | null
          organization_id: string | null
          role: Database["public"]["Enums"]["app_role"]
          seat_billing_ends_at: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          account_id: string
          created_at?: string
          disabled_at?: string | null
          email?: string | null
          id?: string
          invite_expires_at?: string | null
          invite_token?: string | null
          invited_at?: string
          is_owner?: boolean | null
          organization_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          seat_billing_ends_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          account_id?: string
          created_at?: string
          disabled_at?: string | null
          email?: string | null
          id?: string
          invite_expires_at?: string | null
          invite_token?: string | null
          invited_at?: string
          is_owner?: boolean | null
          organization_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          seat_billing_ends_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "account_users_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_user_actions: {
        Row: {
          action: string
          action_type: string | null
          admin_id: string
          created_at: string
          details: Json | null
          id: string
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          action_type?: string | null
          admin_id: string
          created_at?: string
          details?: Json | null
          id?: string
          target_user_id: string
        }
        Update: {
          action?: string
          action_type?: string | null
          admin_id?: string
          created_at?: string
          details?: Json | null
          id?: string
          target_user_id?: string
        }
        Relationships: []
      }
      ai_agent_personas: {
        Row: {
          bucket_max: number | null
          bucket_min: number
          created_at: string | null
          id: string
          language_examples: string
          name: string
          persona_summary: string
          tone_guidelines: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          bucket_max?: number | null
          bucket_min: number
          created_at?: string | null
          id?: string
          language_examples: string
          name: string
          persona_summary: string
          tone_guidelines: string
          updated_at?: string | null
        }
        Update: {
          bucket_max?: number | null
          bucket_min?: number
          created_at?: string | null
          id?: string
          language_examples?: string
          name?: string
          persona_summary?: string
          tone_guidelines?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      ai_assessment_prompts: {
        Row: {
          assessment_id: string
          created_at: string
          error: string | null
          id: string
          model: string | null
          prompt: string
          response: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          created_at?: string
          error?: string | null
          id?: string
          model?: string | null
          prompt: string
          response?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assessment_id?: string
          created_at?: string
          error?: string | null
          id?: string
          model?: string | null
          prompt?: string
          response?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_assessment_prompts_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "ai_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_assessments: {
        Row: {
          account_id: string | null
          created_at: string
          findings: NonNullable<Json>
          id: string
          is_demo: boolean
          model: string | null
          pinned: boolean
          scope: string
          subject_id: string
          subject_type: string
          summary: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          created_at?: string
          findings?: NonNullable<Json>
          id?: string
          is_demo?: boolean
          model?: string | null
          pinned?: boolean
          scope: string
          subject_id: string
          subject_type: string
          summary?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string | null
          created_at?: string
          findings?: NonNullable<Json>
          id?: string
          is_demo?: boolean
          model?: string | null
          pinned?: boolean
          scope?: string
          subject_id?: string
          subject_type?: string
          summary?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_command_logs: {
        Row: {
          command_text: string
          context_type: string | null
          created_at: string
          draft_id: string | null
          id: string
          invoice_id: string | null
          persona_name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          command_text: string
          context_type?: string | null
          created_at?: string
          draft_id?: string | null
          id?: string
          invoice_id?: string | null
          persona_name?: string | null
          user_id: string
        }
        Update: {
          command_text?: string
          context_type?: string | null
          created_at?: string
          draft_id?: string | null
          id?: string
          invoice_id?: string | null
          persona_name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_creations: {
        Row: {
          created_at: string | null
          created_debtor_id: string | null
          created_invoice_ids: Json | null
          id: string
          raw_prompt: string
          structured_json: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_debtor_id?: string | null
          created_invoice_ids?: Json | null
          id?: string
          raw_prompt: string
          structured_json: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string | null
          created_debtor_id?: string | null
          created_invoice_ids?: Json | null
          id?: string
          raw_prompt?: string
          structured_json?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_creations_created_debtor_id_fkey"
            columns: ["created_debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "ai_creations_created_debtor_id_fkey"
            columns: ["created_debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_drafts: {
        Row: {
          agent_persona_id: string | null
          applied_brand_snapshot: Json | null
          auto_approved: boolean | null
          channel: Database["public"]["Enums"]["channel_type"]
          created_at: string | null
          days_past_due: number | null
          id: string
          invoice_id: string | null
          message_body: string
          organization_id: string | null
          recommended_send_date: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["draft_status"] | null
          step_number: number
          subject: string | null
          updated_at: string | null
          user_id: string
          workflow_step_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_persona_id?: string | null
          applied_brand_snapshot?: Json | null
          auto_approved?: boolean | null
          channel: Database["public"]["Enums"]["channel_type"]
          created_at?: string | null
          days_past_due?: number | null
          id?: string
          invoice_id?: string | null
          message_body: string
          organization_id?: string | null
          recommended_send_date?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["draft_status"] | null
          step_number: number
          subject?: string | null
          updated_at?: string | null
          user_id: string
          workflow_step_id?: string | null
        }
        Update: {
          agent_persona_id?: string | null
          applied_brand_snapshot?: Json | null
          auto_approved?: boolean | null
          channel?: Database["public"]["Enums"]["channel_type"]
          created_at?: string | null
          days_past_due?: number | null
          id?: string
          invoice_id?: string | null
          message_body?: string
          organization_id?: string | null
          recommended_send_date?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["draft_status"] | null
          step_number?: number
          subject?: string | null
          updated_at?: string | null
          user_id?: string
          workflow_step_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_drafts_agent_persona_id_fkey"
            columns: ["agent_persona_id"]
            isOneToOne: false
            referencedRelation: "ai_agent_personas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_drafts_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_drafts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_drafts_workflow_step_id_fkey"
            columns: ["workflow_step_id"]
            isOneToOne: false
            referencedRelation: "collection_workflow_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_workflows: {
        Row: {
          cadence_days: NonNullable<Json>
          created_at: string | null
          id: string
          invoice_id: string
          is_active: boolean | null
          max_settlement_pct: number | null
          min_settlement_pct: number | null
          tone: Database["public"]["Enums"]["tone_type"] | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cadence_days: NonNullable<Json>
          created_at?: string | null
          id?: string
          invoice_id: string
          is_active?: boolean | null
          max_settlement_pct?: number | null
          min_settlement_pct?: number | null
          tone?: Database["public"]["Enums"]["tone_type"] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cadence_days?: NonNullable<Json>
          created_at?: string | null
          id?: string
          invoice_id?: string
          is_active?: boolean | null
          max_settlement_pct?: number | null
          min_settlement_pct?: number | null
          tone?: Database["public"]["Enums"]["tone_type"] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_workflows_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      ar_introduction_emails: {
        Row: {
          business_name: string | null
          created_at: string
          debtor_email: string
          debtor_id: string
          id: string
          organization_id: string | null
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_name?: string | null
          created_at?: string
          debtor_email: string
          debtor_id: string
          id?: string
          organization_id?: string | null
          sent_at?: string
          user_id: string
        }
        Update: {
          business_name?: string | null
          created_at?: string
          debtor_email?: string
          debtor_id?: string
          id?: string
          organization_id?: string | null
          sent_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ar_introduction_emails_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "ar_introduction_emails_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ar_introduction_emails_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ar_page_access_logs: {
        Row: {
          accessed_at: string | null
          branding_settings_id: string | null
          id: string
          ip_address: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          accessed_at?: string | null
          branding_settings_id?: string | null
          id?: string
          ip_address?: string | null
          user_agent?: string | null
        }
        Update: {
          accessed_at?: string | null
          branding_settings_id?: string | null
          id?: string
          ip_address?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ar_page_access_logs_branding_settings_id_fkey"
            columns: ["branding_settings_id"]
            isOneToOne: false
            referencedRelation: "branding_settings"
            referencedColumns: ["id"]
          },
        ]
      }
      ar_summary: {
        Row: {
          as_of_date: string
          bucket_1_30: number | null
          bucket_120_plus: number | null
          bucket_31_60: number | null
          bucket_61_90: number | null
          bucket_91_120: number | null
          bucket_current: number | null
          created_at: string
          debtor_id: string | null
          id: string
          upload_batch_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          as_of_date: string
          bucket_1_30?: number | null
          bucket_120_plus?: number | null
          bucket_31_60?: number | null
          bucket_61_90?: number | null
          bucket_91_120?: number | null
          bucket_current?: number | null
          created_at?: string
          debtor_id?: string | null
          id?: string
          upload_batch_id?: string | null
          user_id: string
        }
        Update: {
          as_of_date?: string
          bucket_1_30?: number | null
          bucket_120_plus?: number | null
          bucket_31_60?: number | null
          bucket_61_90?: number | null
          bucket_91_120?: number | null
          bucket_current?: number | null
          created_at?: string
          debtor_id?: string | null
          id?: string
          upload_batch_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ar_summary_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "ar_summary_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ar_summary_upload_batch_id_fkey"
            columns: ["upload_batch_id"]
            isOneToOne: false
            referencedRelation: "upload_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      asc606_assessments: {
        Row: {
          account_id: string
          completed_at: string | null
          contract_id: string
          cost_cents: number
          cost_credits: number
          created_at: string
          error: string | null
          id: string
          model_version: string | null
          payment_method: string | null
          pdf_storage_path: string | null
          report_jsonb: Json | null
          report_markdown: string | null
          requested_by: string
          risk_band: string | null
          risk_score: number | null
          status: string
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          completed_at?: string | null
          contract_id: string
          cost_cents?: number
          cost_credits?: number
          created_at?: string
          error?: string | null
          id?: string
          model_version?: string | null
          payment_method?: string | null
          pdf_storage_path?: string | null
          report_jsonb?: Json | null
          report_markdown?: string | null
          requested_by: string
          risk_band?: string | null
          risk_score?: number | null
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string
          completed_at?: string | null
          contract_id?: string
          cost_cents?: number
          cost_credits?: number
          created_at?: string
          error?: string | null
          id?: string
          model_version?: string | null
          payment_method?: string | null
          pdf_storage_path?: string | null
          report_jsonb?: Json | null
          report_markdown?: string | null
          requested_by?: string
          risk_band?: string | null
          risk_score?: number | null
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      asc606_credit_ledger: {
        Row: {
          account_id: string
          assessment_id: string | null
          contract_id: string | null
          created_at: string
          created_by: string | null
          delta: number
          effective_unit_price_cents: number | null
          id: string
          included_credits: number
          kind: string
          note: string | null
          overage_credits: number | null
          prepaid_credits: number | null
          reference_id: string | null
          service: string
          stripe_checkout_session_id: string | null
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          unit_price_cents: number | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          assessment_id?: string | null
          contract_id?: string | null
          created_at?: string
          created_by?: string | null
          delta: number
          effective_unit_price_cents?: number | null
          id?: string
          included_credits?: number
          kind: string
          note?: string | null
          overage_credits?: number | null
          prepaid_credits?: number | null
          reference_id?: string | null
          service?: string
          stripe_checkout_session_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          unit_price_cents?: number | null
        }
        Update: {
          account_id?: string
          assessment_id?: string | null
          contract_id?: string | null
          created_at?: string
          created_by?: string | null
          delta?: number
          effective_unit_price_cents?: number | null
          id?: string
          included_credits?: number
          kind?: string
          note?: string | null
          overage_credits?: number | null
          prepaid_credits?: number | null
          reference_id?: string | null
          service?: string
          stripe_checkout_session_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          unit_price_cents?: number | null
        }
        Relationships: []
      }
      asc606_credit_wallets: {
        Row: {
          account_id: string
          balance_credits: number
          created_at: string
          id: string
          lifetime_consumed: number
          lifetime_purchased: number
          overage_enabled: boolean
          pending_overage_credits: number
          stripe_customer_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          balance_credits?: number
          created_at?: string
          id?: string
          lifetime_consumed?: number
          lifetime_purchased?: number
          overage_enabled?: boolean
          pending_overage_credits?: number
          stripe_customer_id?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string
          balance_credits?: number
          created_at?: string
          id?: string
          lifetime_consumed?: number
          lifetime_purchased?: number
          overage_enabled?: boolean
          pending_overage_credits?: number
          stripe_customer_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      asc606_guidance_messages: {
        Row: {
          account_id: string
          assessment_id: string | null
          contract_id: string
          created_at: string
          created_by: string
          guidance: string
          guidance_jsonb: Json | null
          id: string
          model_version: string | null
          prompt: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          assessment_id?: string | null
          contract_id: string
          created_at?: string
          created_by: string
          guidance: string
          guidance_jsonb?: Json | null
          id?: string
          model_version?: string | null
          prompt: string
        }
        Update: {
          account_id?: string
          assessment_id?: string | null
          contract_id?: string
          created_at?: string
          created_by?: string
          guidance?: string
          guidance_jsonb?: Json | null
          id?: string
          model_version?: string | null
          prompt?: string
        }
        Relationships: [
          {
            foreignKeyName: "asc606_guidance_messages_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "asc606_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: Json | null
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: Json | null
          session_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          session_id?: string | null
        }
        Relationships: []
      }
      assessment_leads: {
        Row: {
          age_band: string
          annual_rate: number
          breakeven_pct: number | null
          company: string | null
          created_at: string
          delay_cost: number | null
          email: string | null
          gpt_json: Json | null
          id: string
          loss_pct_band: string
          loss_risk_cost: number | null
          name: string | null
          overdue_count: number
          overdue_total: number
          recouply_cost: number | null
          risk_tier: string | null
          roi_multiple: number | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          age_band: string
          annual_rate: number
          breakeven_pct?: number | null
          company?: string | null
          created_at?: string
          delay_cost?: number | null
          email?: string | null
          gpt_json?: Json | null
          id?: string
          loss_pct_band: string
          loss_risk_cost?: number | null
          name?: string | null
          overdue_count: number
          overdue_total: number
          recouply_cost?: number | null
          risk_tier?: string | null
          roi_multiple?: number | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          age_band?: string
          annual_rate?: number
          breakeven_pct?: number | null
          company?: string | null
          created_at?: string
          delay_cost?: number | null
          email?: string | null
          gpt_json?: Json | null
          id?: string
          loss_pct_band?: string
          loss_risk_cost?: number | null
          name?: string | null
          overdue_count?: number
          overdue_total?: number
          recouply_cost?: number | null
          risk_tier?: string | null
          roi_multiple?: number | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action_type: string
          created_at: string
          id: string
          ip_address: string | null
          metadata: Json | null
          new_values: Json | null
          old_values: Json | null
          resource_id: string | null
          resource_type: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          created_at?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          resource_id?: string | null
          resource_type: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action_type?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          resource_id?: string | null
          resource_type?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      blocked_users: {
        Row: {
          blocked_at: string
          blocked_by: string | null
          created_at: string
          email: string
          expires_at: string | null
          id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          blocked_at?: string
          blocked_by?: string | null
          created_at?: string
          email: string
          expires_at?: string | null
          id?: string
          reason?: string | null
        }
        Update: {
          blocked_at?: string
          blocked_by?: string | null
          created_at?: string
          email?: string
          expires_at?: string | null
          id?: string
          reason?: string | null
        }
        Relationships: []
      }
      branding_settings: {
        Row: {
          accent_color: string | null
          ar_contact_email: string | null
          ar_page_enabled: boolean | null
          ar_page_last_updated_at: string | null
          ar_page_public_token: string | null
          auto_approve_drafts: boolean
          business_description: string | null
          business_domain: string | null
          business_name: string
          created_at: string | null
          email_footer: string | null
          email_format: string | null
          email_signature: string | null
          email_wrapper_enabled: boolean | null
          escalation_contact_email: string | null
          escalation_contact_name: string | null
          escalation_contact_phone: string | null
          footer_disclaimer: string | null
          from_email: string | null
          from_email_verification_status: string | null
          from_email_verified: boolean | null
          from_name: string | null
          id: string
          include_portal_link_in_outreach: boolean
          industry: string | null
          last_test_email_sent_at: string | null
          logo_url: string | null
          organization_id: string | null
          primary_color: string | null
          public_invoice_links_enabled: boolean | null
          reply_to_email: string | null
          sending_mode: string | null
          stripe_payment_link: string | null
          supported_payment_methods: Json | null
          updated_at: string | null
          use_persona_signatures: boolean | null
          user_id: string
          verified_from_email: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          ar_contact_email?: string | null
          ar_page_enabled?: boolean | null
          ar_page_last_updated_at?: string | null
          ar_page_public_token?: string | null
          auto_approve_drafts?: boolean
          business_description?: string | null
          business_domain?: string | null
          business_name: string
          created_at?: string | null
          email_footer?: string | null
          email_format?: string | null
          email_signature?: string | null
          email_wrapper_enabled?: boolean | null
          escalation_contact_email?: string | null
          escalation_contact_name?: string | null
          escalation_contact_phone?: string | null
          footer_disclaimer?: string | null
          from_email?: string | null
          from_email_verification_status?: string | null
          from_email_verified?: boolean | null
          from_name?: string | null
          id?: string
          include_portal_link_in_outreach?: boolean
          industry?: string | null
          last_test_email_sent_at?: string | null
          logo_url?: string | null
          organization_id?: string | null
          primary_color?: string | null
          public_invoice_links_enabled?: boolean | null
          reply_to_email?: string | null
          sending_mode?: string | null
          stripe_payment_link?: string | null
          supported_payment_methods?: Json | null
          updated_at?: string | null
          use_persona_signatures?: boolean | null
          user_id: string
          verified_from_email?: string | null
        }
        Update: {
          accent_color?: string | null
          ar_contact_email?: string | null
          ar_page_enabled?: boolean | null
          ar_page_last_updated_at?: string | null
          ar_page_public_token?: string | null
          auto_approve_drafts?: boolean
          business_description?: string | null
          business_domain?: string | null
          business_name?: string
          created_at?: string | null
          email_footer?: string | null
          email_format?: string | null
          email_signature?: string | null
          email_wrapper_enabled?: boolean | null
          escalation_contact_email?: string | null
          escalation_contact_name?: string | null
          escalation_contact_phone?: string | null
          footer_disclaimer?: string | null
          from_email?: string | null
          from_email_verification_status?: string | null
          from_email_verified?: boolean | null
          from_name?: string | null
          id?: string
          include_portal_link_in_outreach?: boolean
          industry?: string | null
          last_test_email_sent_at?: string | null
          logo_url?: string | null
          organization_id?: string | null
          primary_color?: string | null
          public_invoice_links_enabled?: boolean | null
          reply_to_email?: string | null
          sending_mode?: string | null
          stripe_payment_link?: string | null
          supported_payment_methods?: Json | null
          updated_at?: string | null
          use_persona_signatures?: boolean | null
          user_id?: string
          verified_from_email?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "branding_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      broadcast_recipients: {
        Row: {
          attempts: number
          broadcast_id: string
          company: string | null
          created_at: string
          email: string
          id: string
          last_error: string | null
          name: string | null
          sent_at: string | null
          status: string
          unsubscribe_token: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          broadcast_id: string
          company?: string | null
          created_at?: string
          email: string
          id?: string
          last_error?: string | null
          name?: string | null
          sent_at?: string | null
          status?: string
          unsubscribe_token?: string | null
          updated_at?: string
        }
        Update: {
          attempts?: number
          broadcast_id?: string
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          last_error?: string | null
          name?: string | null
          sent_at?: string | null
          status?: string
          unsubscribe_token?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "broadcast_recipients_broadcast_id_fkey"
            columns: ["broadcast_id"]
            isOneToOne: false
            referencedRelation: "email_broadcasts"
            referencedColumns: ["id"]
          },
        ]
      }
      cached_reports: {
        Row: {
          created_at: string
          generated_at: string
          id: string
          last_manual_refresh_at: string | null
          report_data: NonNullable<Json>
          report_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generated_at?: string
          id?: string
          last_manual_refresh_at?: string | null
          report_data?: NonNullable<Json>
          report_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          generated_at?: string
          id?: string
          last_manual_refresh_at?: string | null
          report_data?: NonNullable<Json>
          report_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      campaign_accounts: {
        Row: {
          amount_collected: number | null
          balance_at_assignment: number | null
          campaign_id: string
          created_at: string
          debtor_id: string
          id: string
          last_action_at: string | null
          notes: string | null
          risk_score_at_assignment: number | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_collected?: number | null
          balance_at_assignment?: number | null
          campaign_id: string
          created_at?: string
          debtor_id: string
          id?: string
          last_action_at?: string | null
          notes?: string | null
          risk_score_at_assignment?: number | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_collected?: number | null
          balance_at_assignment?: number | null
          campaign_id?: string
          created_at?: string
          debtor_id?: string
          id?: string
          last_action_at?: string | null
          notes?: string | null
          risk_score_at_assignment?: number | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_accounts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "collection_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_accounts_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "campaign_accounts_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_outreach_emails: {
        Row: {
          body_html: string | null
          body_text: string | null
          campaign_id: string
          created_at: string
          created_by: string | null
          day_offset: number
          id: string
          status: string
          step_number: number
          subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_html?: string | null
          body_text?: string | null
          campaign_id: string
          created_at?: string
          created_by?: string | null
          day_offset?: number
          id?: string
          status?: string
          step_number: number
          subject?: string | null
          updated_at?: string
        }
        Update: {
          body_html?: string | null
          body_text?: string | null
          campaign_id?: string
          created_at?: string
          created_by?: string | null
          day_offset?: number
          id?: string
          status?: string
          step_number?: number
          subject?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_outreach_emails_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "marketing_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_activities: {
        Row: {
          activity_type: string
          channel: string
          created_at: string | null
          debtor_id: string
          delivered_at: string | null
          direction: string
          id: string
          invoice_id: string | null
          is_demo: boolean
          linked_draft_id: string | null
          linked_outreach_log_id: string | null
          message_body: string
          metadata: Json | null
          opened_at: string | null
          organization_id: string | null
          responded_at: string | null
          response_message: string | null
          sent_at: string | null
          subject: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          channel: string
          created_at?: string | null
          debtor_id: string
          delivered_at?: string | null
          direction: string
          id?: string
          invoice_id?: string | null
          is_demo?: boolean
          linked_draft_id?: string | null
          linked_outreach_log_id?: string | null
          message_body: string
          metadata?: Json | null
          opened_at?: string | null
          organization_id?: string | null
          responded_at?: string | null
          response_message?: string | null
          sent_at?: string | null
          subject?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          activity_type?: string
          channel?: string
          created_at?: string | null
          debtor_id?: string
          delivered_at?: string | null
          direction?: string
          id?: string
          invoice_id?: string | null
          is_demo?: boolean
          linked_draft_id?: string | null
          linked_outreach_log_id?: string | null
          message_body?: string
          metadata?: Json | null
          opened_at?: string | null
          organization_id?: string | null
          responded_at?: string | null
          response_message?: string | null
          sent_at?: string | null
          subject?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_activities_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "collection_activities_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_activities_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_activities_linked_draft_id_fkey"
            columns: ["linked_draft_id"]
            isOneToOne: false
            referencedRelation: "ai_drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_activities_linked_outreach_log_id_fkey"
            columns: ["linked_outreach_log_id"]
            isOneToOne: false
            referencedRelation: "outreach_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_activities_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_campaigns: {
        Row: {
          accounts_collected: number | null
          accounts_contacted: number | null
          ai_confidence_score: number | null
          ai_recommended_channel: string | null
          ai_recommended_tone: string | null
          ai_strategy: string | null
          amount_collected: number | null
          created_at: string
          description: string | null
          ends_at: string | null
          id: string
          max_balance: number | null
          max_days_past_due: number | null
          max_risk_score: number | null
          min_balance: number | null
          min_days_past_due: number | null
          min_risk_score: number | null
          name: string
          organization_id: string | null
          priority: number | null
          starts_at: string | null
          status: string
          target_risk_tier: string
          total_accounts: number | null
          total_balance: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accounts_collected?: number | null
          accounts_contacted?: number | null
          ai_confidence_score?: number | null
          ai_recommended_channel?: string | null
          ai_recommended_tone?: string | null
          ai_strategy?: string | null
          amount_collected?: number | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          max_balance?: number | null
          max_days_past_due?: number | null
          max_risk_score?: number | null
          min_balance?: number | null
          min_days_past_due?: number | null
          min_risk_score?: number | null
          name: string
          organization_id?: string | null
          priority?: number | null
          starts_at?: string | null
          status?: string
          target_risk_tier: string
          total_accounts?: number | null
          total_balance?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          accounts_collected?: number | null
          accounts_contacted?: number | null
          ai_confidence_score?: number | null
          ai_recommended_channel?: string | null
          ai_recommended_tone?: string | null
          ai_strategy?: string | null
          amount_collected?: number | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          max_balance?: number | null
          max_days_past_due?: number | null
          max_risk_score?: number | null
          min_balance?: number | null
          min_days_past_due?: number | null
          min_risk_score?: number | null
          name?: string
          organization_id?: string | null
          priority?: number | null
          starts_at?: string | null
          status?: string
          target_risk_tier?: string
          total_accounts?: number | null
          total_balance?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_campaigns_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_outcomes: {
        Row: {
          activity_id: string | null
          amount: number | null
          created_at: string | null
          debtor_id: string
          dispute_reason: string | null
          dispute_status: string | null
          id: string
          invoice_id: string | null
          notes: string | null
          outcome_details: Json | null
          outcome_type: string
          payment_date: string | null
          promise_to_pay_amount: number | null
          promise_to_pay_date: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id?: string | null
          amount?: number | null
          created_at?: string | null
          debtor_id: string
          dispute_reason?: string | null
          dispute_status?: string | null
          id?: string
          invoice_id?: string | null
          notes?: string | null
          outcome_details?: Json | null
          outcome_type: string
          payment_date?: string | null
          promise_to_pay_amount?: number | null
          promise_to_pay_date?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          activity_id?: string | null
          amount?: number | null
          created_at?: string | null
          debtor_id?: string
          dispute_reason?: string | null
          dispute_status?: string | null
          id?: string
          invoice_id?: string | null
          notes?: string | null
          outcome_details?: Json | null
          outcome_type?: string
          payment_date?: string | null
          promise_to_pay_amount?: number | null
          promise_to_pay_date?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_outcomes_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "collection_activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_outcomes_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "collection_outcomes_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_outcomes_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_tasks: {
        Row: {
          activity_id: string | null
          ai_reasoning: string | null
          archived_at: string | null
          assigned_persona: string | null
          assigned_to: string | null
          assignment_email_sent_at: string | null
          completed_at: string | null
          created_at: string | null
          debtor_id: string
          details: string | null
          due_date: string | null
          from_email: string | null
          id: string
          inbound_email_id: string | null
          invoice_id: string | null
          is_archived: boolean | null
          is_demo: boolean
          level: string | null
          notes: Json | null
          organization_id: string | null
          original_email_body: string | null
          priority: string
          raw_email: string | null
          recommended_action: string | null
          response_includes_invoice: boolean | null
          response_includes_portal: boolean | null
          response_includes_w9: boolean | null
          response_sent_at: string | null
          response_sent_to: string | null
          response_status: string | null
          source: string | null
          source_ref: Json | null
          status: string
          subject: string | null
          suggested_response_body: string | null
          suggested_response_subject: string | null
          summary: string
          task_source: string
          task_type: string
          to_email: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id?: string | null
          ai_reasoning?: string | null
          archived_at?: string | null
          assigned_persona?: string | null
          assigned_to?: string | null
          assignment_email_sent_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          debtor_id: string
          details?: string | null
          due_date?: string | null
          from_email?: string | null
          id?: string
          inbound_email_id?: string | null
          invoice_id?: string | null
          is_archived?: boolean | null
          is_demo?: boolean
          level?: string | null
          notes?: Json | null
          organization_id?: string | null
          original_email_body?: string | null
          priority?: string
          raw_email?: string | null
          recommended_action?: string | null
          response_includes_invoice?: boolean | null
          response_includes_portal?: boolean | null
          response_includes_w9?: boolean | null
          response_sent_at?: string | null
          response_sent_to?: string | null
          response_status?: string | null
          source?: string | null
          source_ref?: Json | null
          status?: string
          subject?: string | null
          suggested_response_body?: string | null
          suggested_response_subject?: string | null
          summary: string
          task_source?: string
          task_type: string
          to_email?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          activity_id?: string | null
          ai_reasoning?: string | null
          archived_at?: string | null
          assigned_persona?: string | null
          assigned_to?: string | null
          assignment_email_sent_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          debtor_id?: string
          details?: string | null
          due_date?: string | null
          from_email?: string | null
          id?: string
          inbound_email_id?: string | null
          invoice_id?: string | null
          is_archived?: boolean | null
          is_demo?: boolean
          level?: string | null
          notes?: Json | null
          organization_id?: string | null
          original_email_body?: string | null
          priority?: string
          raw_email?: string | null
          recommended_action?: string | null
          response_includes_invoice?: boolean | null
          response_includes_portal?: boolean | null
          response_includes_w9?: boolean | null
          response_sent_at?: string | null
          response_sent_to?: string | null
          response_status?: string | null
          source?: string | null
          source_ref?: Json | null
          status?: string
          subject?: string | null
          suggested_response_body?: string | null
          suggested_response_subject?: string | null
          summary?: string
          task_source?: string
          task_type?: string
          to_email?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_tasks_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "collection_activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_tasks_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "collection_tasks_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_tasks_inbound_email_id_fkey"
            columns: ["inbound_email_id"]
            isOneToOne: false
            referencedRelation: "inbound_emails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_tasks_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_tasks_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_workflow_steps: {
        Row: {
          ai_template_type: string
          body_template: string
          channel: Database["public"]["Enums"]["channel_type"]
          created_at: string | null
          day_offset: number
          id: string
          is_active: boolean | null
          is_step_approved: boolean | null
          label: string
          requires_review: boolean | null
          sms_template: string | null
          step_approved_at: string | null
          step_order: number
          subject_template: string | null
          trigger_type: string
          updated_at: string | null
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          ai_template_type: string
          body_template: string
          channel: Database["public"]["Enums"]["channel_type"]
          created_at?: string | null
          day_offset: number
          id?: string
          is_active?: boolean | null
          is_step_approved?: boolean | null
          label: string
          requires_review?: boolean | null
          sms_template?: string | null
          step_approved_at?: string | null
          step_order: number
          subject_template?: string | null
          trigger_type: string
          updated_at?: string | null
          workflow_id: string
        }
        Update: {
          ai_template_type?: string
          body_template?: string
          channel?: Database["public"]["Enums"]["channel_type"]
          created_at?: string | null
          day_offset?: number
          id?: string
          is_active?: boolean | null
          is_step_approved?: boolean | null
          label?: string
          requires_review?: boolean | null
          sms_template?: string | null
          step_approved_at?: string | null
          step_order?: number
          subject_template?: string | null
          trigger_type?: string
          updated_at?: string | null
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_workflow_steps_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "collection_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_workflows: {
        Row: {
          aging_bucket: string
          auto_generate_drafts: boolean | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          is_default: boolean | null
          is_locked: boolean | null
          is_template_approved: boolean | null
          name: string
          persona_id: string | null
          template_approved_at: string | null
          template_approved_by: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          aging_bucket: string
          auto_generate_drafts?: boolean | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          is_locked?: boolean | null
          is_template_approved?: boolean | null
          name: string
          persona_id?: string | null
          template_approved_at?: string | null
          template_approved_by?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          aging_bucket?: string
          auto_generate_drafts?: boolean | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          is_locked?: boolean | null
          is_template_approved?: boolean | null
          name?: string
          persona_id?: string | null
          template_approved_at?: string | null
          template_approved_by?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "collection_workflows_persona_id_fkey"
            columns: ["persona_id"]
            isOneToOne: false
            referencedRelation: "ai_agent_personas"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_documents: {
        Row: {
          account_id: string
          asc_standard: string
          byte_size: number | null
          created_at: string
          credits_charged: number | null
          doc_category: string | null
          error: string | null
          extracted_text: string | null
          file_name: string
          id: string
          indexed_at: string | null
          key_policies: Json | null
          mime_type: string | null
          model_version: string | null
          page_count: number | null
          payment_method: string | null
          status: string
          storage_path: string
          summary: string | null
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          asc_standard?: string
          byte_size?: number | null
          created_at?: string
          credits_charged?: number | null
          doc_category?: string | null
          error?: string | null
          extracted_text?: string | null
          file_name: string
          id?: string
          indexed_at?: string | null
          key_policies?: Json | null
          mime_type?: string | null
          model_version?: string | null
          page_count?: number | null
          payment_method?: string | null
          status?: string
          storage_path: string
          summary?: string | null
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          account_id?: string
          asc_standard?: string
          byte_size?: number | null
          created_at?: string
          credits_charged?: number | null
          doc_category?: string | null
          error?: string | null
          extracted_text?: string | null
          file_name?: string
          id?: string
          indexed_at?: string | null
          key_policies?: Json | null
          mime_type?: string | null
          model_version?: string | null
          page_count?: number | null
          payment_method?: string | null
          status?: string
          storage_path?: string
          summary?: string | null
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      consumption_events: {
        Row: {
          actor_user_id: string | null
          agent_id: string | null
          charged_usd: number
          completed_at: string | null
          created_at: string
          id: string
          idempotency_key: string
          organization_id: string
          price_version_id: string
          provider_reference: string | null
          quantity: number
          release_reason: string | null
          reserved_usd: number
          service_key: string
          status: string
          unit_price_usd: number
        }
        ComputedFields: never
        Insert: {
          actor_user_id?: string | null
          agent_id?: string | null
          charged_usd?: number
          completed_at?: string | null
          created_at?: string
          id?: string
          idempotency_key: string
          organization_id: string
          price_version_id: string
          provider_reference?: string | null
          quantity: number
          release_reason?: string | null
          reserved_usd: number
          service_key: string
          status?: string
          unit_price_usd: number
        }
        Update: {
          actor_user_id?: string | null
          agent_id?: string | null
          charged_usd?: number
          completed_at?: string | null
          created_at?: string
          id?: string
          idempotency_key?: string
          organization_id?: string
          price_version_id?: string
          provider_reference?: string | null
          quantity?: number
          release_reason?: string | null
          reserved_usd?: number
          service_key?: string
          status?: string
          unit_price_usd?: number
        }
        Relationships: [
          {
            foreignKeyName: "consumption_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumption_events_price_version_id_fkey"
            columns: ["price_version_id"]
            isOneToOne: false
            referencedRelation: "consumption_price_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumption_events_service_key_fkey"
            columns: ["service_key"]
            isOneToOne: false
            referencedRelation: "consumption_services"
            referencedColumns: ["service_key"]
          },
        ]
      }
      consumption_ledger: {
        Row: {
          amount_usd: number
          corrects_id: string | null
          created_at: string
          created_by: string | null
          event_id: string | null
          id: string
          kind: string
          organization_id: string
          purchase_id: string | null
          reservation_delta_usd: number
        }
        ComputedFields: never
        Insert: {
          amount_usd?: number
          corrects_id?: string | null
          created_at?: string
          created_by?: string | null
          event_id?: string | null
          id?: string
          kind: string
          organization_id: string
          purchase_id?: string | null
          reservation_delta_usd?: number
        }
        Update: {
          amount_usd?: number
          corrects_id?: string | null
          created_at?: string
          created_by?: string | null
          event_id?: string | null
          id?: string
          kind?: string
          organization_id?: string
          purchase_id?: string | null
          reservation_delta_usd?: number
        }
        Relationships: [
          {
            foreignKeyName: "consumption_ledger_corrects_id_fkey"
            columns: ["corrects_id"]
            isOneToOne: false
            referencedRelation: "consumption_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumption_ledger_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "consumption_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumption_ledger_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumption_ledger_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "consumption_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      consumption_price_versions: {
        Row: {
          approved: boolean
          created_at: string
          created_by: string | null
          effective_from: string
          id: string
          service_key: string
          unit_price_usd: number
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          created_at?: string
          created_by?: string | null
          effective_from?: string
          id?: string
          service_key: string
          unit_price_usd: number
        }
        Update: {
          approved?: boolean
          created_at?: string
          created_by?: string | null
          effective_from?: string
          id?: string
          service_key?: string
          unit_price_usd?: number
        }
        Relationships: [
          {
            foreignKeyName: "consumption_price_versions_service_key_fkey"
            columns: ["service_key"]
            isOneToOne: false
            referencedRelation: "consumption_services"
            referencedColumns: ["service_key"]
          },
        ]
      }
      consumption_provider_costs: {
        Row: {
          cost_usd: number | null
          created_at: string
          event_id: string
          id: string
          provider: string
          reconciliation_status: string
        }
        ComputedFields: never
        Insert: {
          cost_usd?: number | null
          created_at?: string
          event_id: string
          id?: string
          provider: string
          reconciliation_status?: string
        }
        Update: {
          cost_usd?: number | null
          created_at?: string
          event_id?: string
          id?: string
          provider?: string
          reconciliation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "consumption_provider_costs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "consumption_events"
            referencedColumns: ["id"]
          },
        ]
      }
      consumption_purchases: {
        Row: {
          amount_usd: number
          created_at: string
          created_by: string | null
          currency: string
          id: string
          organization_id: string
          status: string
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_usd: number
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          organization_id: string
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          verified_at?: string | null
        }
        Update: {
          amount_usd?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          organization_id?: string
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consumption_purchases_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      consumption_rollouts: {
        Row: {
          enabled: boolean
          organization_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          organization_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          organization_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consumption_rollouts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      consumption_services: {
        Row: {
          billing_unit: string
          bundle_policy: string
          enabled: boolean
          name: string
          service_key: string
        }
        ComputedFields: never
        Insert: {
          billing_unit: string
          bundle_policy?: string
          enabled?: boolean
          name: string
          service_key: string
        }
        Update: {
          billing_unit?: string
          bundle_policy?: string
          enabled?: boolean
          name?: string
          service_key?: string
        }
        Relationships: []
      }
      consumption_wallets: {
        Row: {
          balance_usd: number
          currency: string
          daily_limit_usd: number | null
          monthly_limit_usd: number | null
          organization_id: string
          reserved_usd: number
        }
        ComputedFields: never
        Insert: {
          balance_usd?: number
          currency?: string
          daily_limit_usd?: number | null
          monthly_limit_usd?: number | null
          organization_id: string
          reserved_usd?: number
        }
        Update: {
          balance_usd?: number
          currency?: string
          daily_limit_usd?: number | null
          monthly_limit_usd?: number | null
          organization_id?: string
          reserved_usd?: number
        }
        Relationships: [
          {
            foreignKeyName: "consumption_wallets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_requests: {
        Row: {
          billing_system: string | null
          company: string
          created_at: string
          email: string
          id: string
          message: string | null
          monthly_invoices: string | null
          name: string
          notification_claimed_at: string | null
          team_size: string | null
        }
        ComputedFields: never
        Insert: {
          billing_system?: string | null
          company: string
          created_at?: string
          email: string
          id?: string
          message?: string | null
          monthly_invoices?: string | null
          name: string
          notification_claimed_at?: string | null
          team_size?: string | null
        }
        Update: {
          billing_system?: string | null
          company?: string
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          monthly_invoices?: string | null
          name?: string
          notification_claimed_at?: string | null
          team_size?: string | null
        }
        Relationships: []
      }
      contacts: {
        Row: {
          created_at: string | null
          debtor_id: string
          email: string | null
          external_contact_id: string
          first_name: string | null
          id: string
          is_demo: boolean
          is_primary: boolean | null
          last_name: string | null
          name: string | null
          phone: string | null
          raw: Json | null
          source: string
          title: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          debtor_id: string
          email?: string | null
          external_contact_id: string
          first_name?: string | null
          id?: string
          is_demo?: boolean
          is_primary?: boolean | null
          last_name?: string | null
          name?: string | null
          phone?: string | null
          raw?: Json | null
          source?: string
          title?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          debtor_id?: string
          email?: string | null
          external_contact_id?: string
          first_name?: string | null
          id?: string
          is_demo?: boolean
          is_primary?: boolean | null
          last_name?: string | null
          name?: string | null
          phone?: string | null
          raw?: Json | null
          source?: string
          title?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "contacts_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_critical_dates: {
        Row: {
          account_id: string
          alert_enabled: boolean
          alert_lead_days: number
          created_at: string
          date_type: string
          debtor_id: string | null
          due_date: string
          id: string
          import_id: string
          last_alerted_at: string | null
          notice_days: number | null
          notify_channel: string
          notify_emails: string[]
          risk_level: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          alert_enabled?: boolean
          alert_lead_days?: number
          created_at?: string
          date_type: string
          debtor_id?: string | null
          due_date: string
          id?: string
          import_id: string
          last_alerted_at?: string | null
          notice_days?: number | null
          notify_channel?: string
          notify_emails?: string[]
          risk_level?: string | null
          status?: string
        }
        Update: {
          account_id?: string
          alert_enabled?: boolean
          alert_lead_days?: number
          created_at?: string
          date_type?: string
          debtor_id?: string | null
          due_date?: string
          id?: string
          import_id?: string
          last_alerted_at?: string | null
          notice_days?: number | null
          notify_channel?: string
          notify_emails?: string[]
          risk_level?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_critical_dates_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_custom_triggers: {
        Row: {
          account_id: string
          channel: string
          comparator: string | null
          created_at: string
          created_by: string | null
          id: string
          import_id: string
          is_active: boolean
          last_fired_at: string | null
          message: string | null
          name: string
          notify_emails: string[]
          offset_days: number | null
          source_field: string
          threshold_value: number | null
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          channel?: string
          comparator?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          import_id: string
          is_active?: boolean
          last_fired_at?: string | null
          message?: string | null
          name: string
          notify_emails?: string[]
          offset_days?: number | null
          source_field: string
          threshold_value?: number | null
          trigger_type: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          channel?: string
          comparator?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          import_id?: string
          is_active?: boolean
          last_fired_at?: string | null
          message?: string | null
          name?: string
          notify_emails?: string[]
          offset_days?: number | null
          source_field?: string
          threshold_value?: number | null
          trigger_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_custom_triggers_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_customer_matches: {
        Row: {
          account_id: string
          candidate_debtor_id: string | null
          created_at: string
          id: string
          import_id: string
          is_selected: boolean
          match_reasons: Json | null
          match_score: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          candidate_debtor_id?: string | null
          created_at?: string
          id?: string
          import_id: string
          is_selected?: boolean
          match_reasons?: Json | null
          match_score?: number
        }
        Update: {
          account_id?: string
          candidate_debtor_id?: string | null
          created_at?: string
          id?: string
          import_id?: string
          is_selected?: boolean
          match_reasons?: Json | null
          match_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_customer_matches_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_invoice_schedules: {
        Row: {
          account_id: string
          amount: number | null
          attachment_source: string | null
          billing_period: string | null
          billing_type: string | null
          category_source: string | null
          completed_at: string | null
          completed_by: string | null
          completion_note: string | null
          completion_status: string
          created_at: string
          currency: string | null
          debtor_id: string | null
          description: string | null
          expected_due_date: string | null
          id: string
          import_id: string
          invoice_created_at: string | null
          invoice_id: string | null
          is_demo: boolean
          lookup_key: string | null
          ocr_scanned_file_id: string | null
          payment_terms: string | null
          pricing_model: string | null
          product_category: string | null
          product_description: string | null
          product_id: string | null
          product_match_confidence: number | null
          product_match_status: string | null
          quantity: number | null
          reconciled_at: string | null
          reconciliation_candidates: Json | null
          reconciliation_status: string
          revenue_type: string | null
          scheduled_date: string
          service_period_end: string | null
          service_period_start: string | null
          status: string
          stripe_price_id: string | null
          stripe_product_id: string | null
          tax_behavior: string | null
          tax_category: string | null
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount?: number | null
          attachment_source?: string | null
          billing_period?: string | null
          billing_type?: string | null
          category_source?: string | null
          completed_at?: string | null
          completed_by?: string | null
          completion_note?: string | null
          completion_status?: string
          created_at?: string
          currency?: string | null
          debtor_id?: string | null
          description?: string | null
          expected_due_date?: string | null
          id?: string
          import_id: string
          invoice_created_at?: string | null
          invoice_id?: string | null
          is_demo?: boolean
          lookup_key?: string | null
          ocr_scanned_file_id?: string | null
          payment_terms?: string | null
          pricing_model?: string | null
          product_category?: string | null
          product_description?: string | null
          product_id?: string | null
          product_match_confidence?: number | null
          product_match_status?: string | null
          quantity?: number | null
          reconciled_at?: string | null
          reconciliation_candidates?: Json | null
          reconciliation_status?: string
          revenue_type?: string | null
          scheduled_date: string
          service_period_end?: string | null
          service_period_start?: string | null
          status?: string
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          tax_behavior?: string | null
          tax_category?: string | null
          unit_price?: number | null
        }
        Update: {
          account_id?: string
          amount?: number | null
          attachment_source?: string | null
          billing_period?: string | null
          billing_type?: string | null
          category_source?: string | null
          completed_at?: string | null
          completed_by?: string | null
          completion_note?: string | null
          completion_status?: string
          created_at?: string
          currency?: string | null
          debtor_id?: string | null
          description?: string | null
          expected_due_date?: string | null
          id?: string
          import_id?: string
          invoice_created_at?: string | null
          invoice_id?: string | null
          is_demo?: boolean
          lookup_key?: string | null
          ocr_scanned_file_id?: string | null
          payment_terms?: string | null
          pricing_model?: string | null
          product_category?: string | null
          product_description?: string | null
          product_id?: string | null
          product_match_confidence?: number | null
          product_match_status?: string | null
          quantity?: number | null
          reconciled_at?: string | null
          reconciliation_candidates?: Json | null
          reconciliation_status?: string
          revenue_type?: string | null
          scheduled_date?: string
          service_period_end?: string | null
          service_period_start?: string | null
          status?: string
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          tax_behavior?: string | null
          tax_category?: string | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_invoice_schedules_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_invoice_schedules_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_invoice_schedules_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_poc_details: {
        Row: {
          account_id: string
          conversion_language: string | null
          conversion_terms: string | null
          created_at: string
          debtor_id: string | null
          id: string
          import_id: string
          pilot_fee: number | null
          poc_end: string | null
          poc_start: string | null
          success_criteria: string | null
          termination_rights: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          conversion_language?: string | null
          conversion_terms?: string | null
          created_at?: string
          debtor_id?: string | null
          id?: string
          import_id: string
          pilot_fee?: number | null
          poc_end?: string | null
          poc_start?: string | null
          success_criteria?: string | null
          termination_rights?: string | null
        }
        Update: {
          account_id?: string
          conversion_language?: string | null
          conversion_terms?: string | null
          created_at?: string
          debtor_id?: string | null
          id?: string
          import_id?: string
          pilot_fee?: number | null
          poc_end?: string | null
          poc_start?: string | null
          success_criteria?: string | null
          termination_rights?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_poc_details_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: true
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_revenue_items: {
        Row: {
          account_id: string
          allocated_price: number | null
          created_at: string
          end_date: string | null
          id: string
          import_id: string
          library_item_id: string
          notes: string | null
          quantity: number
          start_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          allocated_price?: number | null
          created_at?: string
          end_date?: string | null
          id?: string
          import_id: string
          library_item_id: string
          notes?: string | null
          quantity?: number
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string
          allocated_price?: number | null
          created_at?: string
          end_date?: string | null
          id?: string
          import_id?: string
          library_item_id?: string
          notes?: string | null
          quantity?: number
          start_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_revenue_items_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_revenue_items_library_item_id_fkey"
            columns: ["library_item_id"]
            isOneToOne: false
            referencedRelation: "revenue_library_items"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_risk_flags: {
        Row: {
          account_id: string
          created_at: string
          debtor_id: string | null
          description: string | null
          flag_type: string
          id: string
          import_id: string
          resolved: boolean
          severity: string
          source_field: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          debtor_id?: string | null
          description?: string | null
          flag_type: string
          id?: string
          import_id: string
          resolved?: boolean
          severity?: string
          source_field?: string | null
        }
        Update: {
          account_id?: string
          created_at?: string
          debtor_id?: string | null
          description?: string | null
          flag_type?: string
          id?: string
          import_id?: string
          resolved?: boolean
          severity?: string
          source_field?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_risk_flags_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_source_documents: {
        Row: {
          account_id: string
          created_at: string
          id: string
          import_id: string
          metadata: Json | null
          ocr_used: boolean | null
          page_count: number | null
          storage_path: string | null
          text_extracted: boolean | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          id?: string
          import_id: string
          metadata?: Json | null
          ocr_used?: boolean | null
          page_count?: number | null
          storage_path?: string | null
          text_extracted?: boolean | null
        }
        Update: {
          account_id?: string
          created_at?: string
          id?: string
          import_id?: string
          metadata?: Json | null
          ocr_used?: boolean | null
          page_count?: number | null
          storage_path?: string | null
          text_extracted?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_source_documents_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_stripe_invoice_link: {
        Row: {
          actual_amount: number | null
          ai_confidence: number | null
          contract_id: string
          contract_invoice_schedule_id: string | null
          created_at: string
          expected_amount: number | null
          financial_impact: number | null
          id: string
          is_demo: boolean
          recommended_action: string | null
          stripe_invoice_id: string | null
          updated_at: string
          user_id: string
          variance_amount: number | null
          variance_type: string | null
        }
        ComputedFields: never
        Insert: {
          actual_amount?: number | null
          ai_confidence?: number | null
          contract_id: string
          contract_invoice_schedule_id?: string | null
          created_at?: string
          expected_amount?: number | null
          financial_impact?: number | null
          id?: string
          is_demo?: boolean
          recommended_action?: string | null
          stripe_invoice_id?: string | null
          updated_at?: string
          user_id: string
          variance_amount?: number | null
          variance_type?: string | null
        }
        Update: {
          actual_amount?: number | null
          ai_confidence?: number | null
          contract_id?: string
          contract_invoice_schedule_id?: string | null
          created_at?: string
          expected_amount?: number | null
          financial_impact?: number | null
          id?: string
          is_demo?: boolean
          recommended_action?: string | null
          stripe_invoice_id?: string | null
          updated_at?: string
          user_id?: string
          variance_amount?: number | null
          variance_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_stripe_invoice_link_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_stripe_invoice_link_contract_invoice_schedule_id_fkey"
            columns: ["contract_invoice_schedule_id"]
            isOneToOne: false
            referencedRelation: "contract_invoice_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_stripe_product_map: {
        Row: {
          confidence: number | null
          contract_id: string | null
          contract_revenue_item_id: string | null
          created_at: string
          id: string
          is_demo: boolean
          mapping_status: string
          organization_id: string | null
          product_signature: string
          reusable: boolean
          stripe_price_id: string | null
          stripe_product_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          contract_id?: string | null
          contract_revenue_item_id?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          mapping_status?: string
          organization_id?: string | null
          product_signature: string
          reusable?: boolean
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          confidence?: number | null
          contract_id?: string | null
          contract_revenue_item_id?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          mapping_status?: string
          organization_id?: string | null
          product_signature?: string
          reusable?: boolean
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_stripe_product_map_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_stripe_product_map_contract_revenue_item_id_fkey"
            columns: ["contract_revenue_item_id"]
            isOneToOne: false
            referencedRelation: "contract_revenue_items"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_stripe_sync: {
        Row: {
          blocking_issues: NonNullable<Json>
          contract_id: string
          created_at: string
          id: string
          is_demo: boolean
          last_error: Json | null
          last_sync_at: string | null
          organization_id: string | null
          readiness_score: number
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          stripe_subscription_schedule_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocking_issues?: NonNullable<Json>
          contract_id: string
          created_at?: string
          id?: string
          is_demo?: boolean
          last_error?: Json | null
          last_sync_at?: string | null
          organization_id?: string | null
          readiness_score?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          stripe_subscription_schedule_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          blocking_issues?: NonNullable<Json>
          contract_id?: string
          created_at?: string
          id?: string
          is_demo?: boolean
          last_error?: Json | null
          last_sync_at?: string | null
          organization_id?: string | null
          readiness_score?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          stripe_subscription_schedule_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_stripe_sync_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: true
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_stripe_sync_events: {
        Row: {
          action: string
          contract_id: string
          created_at: string
          id: string
          payload: Json | null
          stripe_response: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          contract_id: string
          created_at?: string
          id?: string
          payload?: Json | null
          stripe_response?: Json | null
          user_id: string
        }
        Update: {
          action?: string
          contract_id?: string
          created_at?: string
          id?: string
          payload?: Json | null
          stripe_response?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_stripe_sync_events_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          account_id: string
          ai_extracted_terms: Json | null
          ai_summary: string | null
          contract_type: string | null
          contract_value: number | null
          counterparty_email: string | null
          counterparty_name: string | null
          created_at: string
          created_by: string
          currency: string | null
          effective_date: string | null
          expiry_date: string | null
          id: string
          is_demo: boolean
          metadata: Json | null
          renewal_date: string | null
          status: string
          storage_path: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          ai_extracted_terms?: Json | null
          ai_summary?: string | null
          contract_type?: string | null
          contract_value?: number | null
          counterparty_email?: string | null
          counterparty_name?: string | null
          created_at?: string
          created_by: string
          currency?: string | null
          effective_date?: string | null
          expiry_date?: string | null
          id?: string
          is_demo?: boolean
          metadata?: Json | null
          renewal_date?: string | null
          status?: string
          storage_path?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          ai_extracted_terms?: Json | null
          ai_summary?: string | null
          contract_type?: string | null
          contract_value?: number | null
          counterparty_email?: string | null
          counterparty_name?: string | null
          created_at?: string
          created_by?: string
          currency?: string | null
          effective_date?: string | null
          expiry_date?: string | null
          id?: string
          is_demo?: boolean
          metadata?: Json | null
          renewal_date?: string | null
          status?: string
          storage_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      crm_accounts: {
        Row: {
          account_number: string | null
          created_at: string
          crm_account_id: string
          crm_type: string
          customer_since: string | null
          health_score: string | null
          id: string
          industry: string | null
          lifetime_value: number | null
          mrr: number | null
          name: string
          owner_name: string | null
          raw_json: Json | null
          segment: string | null
          status: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          created_at?: string
          crm_account_id: string
          crm_type: string
          customer_since?: string | null
          health_score?: string | null
          id?: string
          industry?: string | null
          lifetime_value?: number | null
          mrr?: number | null
          name: string
          owner_name?: string | null
          raw_json?: Json | null
          segment?: string | null
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_number?: string | null
          created_at?: string
          crm_account_id?: string
          crm_type?: string
          customer_since?: string | null
          health_score?: string | null
          id?: string
          industry?: string | null
          lifetime_value?: number | null
          mrr?: number | null
          name?: string
          owner_name?: string | null
          raw_json?: Json | null
          segment?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      crm_connections: {
        Row: {
          access_token: string | null
          access_token_encrypted: string | null
          connected_at: string
          created_at: string
          crm_type: string
          id: string
          instance_url: string | null
          last_sync_at: string | null
          refresh_token: string | null
          refresh_token_encrypted: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          access_token_encrypted?: string | null
          connected_at?: string
          created_at?: string
          crm_type: string
          id?: string
          instance_url?: string | null
          last_sync_at?: string | null
          refresh_token?: string | null
          refresh_token_encrypted?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          access_token_encrypted?: string | null
          connected_at?: string
          created_at?: string
          crm_type?: string
          id?: string
          instance_url?: string | null
          last_sync_at?: string | null
          refresh_token?: string | null
          refresh_token_encrypted?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cs_cases: {
        Row: {
          assigned_to: string | null
          case_number: string | null
          case_origin: string | null
          case_type: string | null
          closed_at: string | null
          created_at: string
          debtor_id: string
          description: string | null
          external_case_id: string | null
          id: string
          invoice_id: string | null
          notes: string | null
          opened_at: string | null
          priority: string | null
          raw_json: Json | null
          resolution: string | null
          source_system: string | null
          status: string | null
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          case_number?: string | null
          case_origin?: string | null
          case_type?: string | null
          closed_at?: string | null
          created_at?: string
          debtor_id: string
          description?: string | null
          external_case_id?: string | null
          id?: string
          invoice_id?: string | null
          notes?: string | null
          opened_at?: string | null
          priority?: string | null
          raw_json?: Json | null
          resolution?: string | null
          source_system?: string | null
          status?: string | null
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          case_number?: string | null
          case_origin?: string | null
          case_type?: string | null
          closed_at?: string | null
          created_at?: string
          debtor_id?: string
          description?: string | null
          external_case_id?: string | null
          id?: string
          invoice_id?: string | null
          notes?: string | null
          opened_at?: string | null
          priority?: string | null
          raw_json?: Json | null
          resolution?: string | null
          source_system?: string | null
          status?: string | null
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cs_cases_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "cs_cases_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cs_cases_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_digests: {
        Row: {
          accounts_delinquent: number | null
          accounts_prompt_payers: number | null
          accounts_slow_payers: number | null
          ar_1_30: number | null
          ar_120_plus: number | null
          ar_31_60: number | null
          ar_61_90: number | null
          ar_91_120: number | null
          ar_current: number | null
          avg_paydex_rating: string | null
          avg_paydex_score: number | null
          avg_payment_trend: string | null
          billing_interval: string | null
          cancel_at_period_end: boolean | null
          collection_alerts_summary: Json | null
          collection_trend: string | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          digest_date: string
          email_sent_at: string | null
          health_label: string | null
          health_score: number | null
          high_risk_ar_outstanding: number | null
          high_risk_customers_count: number | null
          id: string
          invoice_allowance: number | null
          invoices_used: number | null
          is_over_limit: boolean | null
          open_tasks_count: number | null
          organization_id: string | null
          overage_invoices: number | null
          overdue_tasks_count: number | null
          payments_collected_last_7_days: number | null
          payments_collected_prev_7_days: number | null
          payments_collected_today: number | null
          payments_collected_yesterday: number
          plan_type: string | null
          portfolio_risk_summary: Json | null
          remaining_quota: number | null
          revenue_risk_summary: Json | null
          subscription_status: string | null
          tasks_created_today: number | null
          total_ar_outstanding: number | null
          total_credit_limit_recommended: number | null
          trial_ends_at: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accounts_delinquent?: number | null
          accounts_prompt_payers?: number | null
          accounts_slow_payers?: number | null
          ar_1_30?: number | null
          ar_120_plus?: number | null
          ar_31_60?: number | null
          ar_61_90?: number | null
          ar_91_120?: number | null
          ar_current?: number | null
          avg_paydex_rating?: string | null
          avg_paydex_score?: number | null
          avg_payment_trend?: string | null
          billing_interval?: string | null
          cancel_at_period_end?: boolean | null
          collection_alerts_summary?: Json | null
          collection_trend?: string | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          digest_date: string
          email_sent_at?: string | null
          health_label?: string | null
          health_score?: number | null
          high_risk_ar_outstanding?: number | null
          high_risk_customers_count?: number | null
          id?: string
          invoice_allowance?: number | null
          invoices_used?: number | null
          is_over_limit?: boolean | null
          open_tasks_count?: number | null
          organization_id?: string | null
          overage_invoices?: number | null
          overdue_tasks_count?: number | null
          payments_collected_last_7_days?: number | null
          payments_collected_prev_7_days?: number | null
          payments_collected_today?: number | null
          payments_collected_yesterday?: number
          plan_type?: string | null
          portfolio_risk_summary?: Json | null
          remaining_quota?: number | null
          revenue_risk_summary?: Json | null
          subscription_status?: string | null
          tasks_created_today?: number | null
          total_ar_outstanding?: number | null
          total_credit_limit_recommended?: number | null
          trial_ends_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          accounts_delinquent?: number | null
          accounts_prompt_payers?: number | null
          accounts_slow_payers?: number | null
          ar_1_30?: number | null
          ar_120_plus?: number | null
          ar_31_60?: number | null
          ar_61_90?: number | null
          ar_91_120?: number | null
          ar_current?: number | null
          avg_paydex_rating?: string | null
          avg_paydex_score?: number | null
          avg_payment_trend?: string | null
          billing_interval?: string | null
          cancel_at_period_end?: boolean | null
          collection_alerts_summary?: Json | null
          collection_trend?: string | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          digest_date?: string
          email_sent_at?: string | null
          health_label?: string | null
          health_score?: number | null
          high_risk_ar_outstanding?: number | null
          high_risk_customers_count?: number | null
          id?: string
          invoice_allowance?: number | null
          invoices_used?: number | null
          is_over_limit?: boolean | null
          open_tasks_count?: number | null
          organization_id?: string | null
          overage_invoices?: number | null
          overdue_tasks_count?: number | null
          payments_collected_last_7_days?: number | null
          payments_collected_prev_7_days?: number | null
          payments_collected_today?: number | null
          payments_collected_yesterday?: number
          plan_type?: string | null
          portfolio_risk_summary?: Json | null
          remaining_quota?: number | null
          revenue_risk_summary?: Json | null
          subscription_status?: string | null
          tasks_created_today?: number | null
          total_ar_outstanding?: number | null
          total_credit_limit_recommended?: number | null
          trial_ends_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_digests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_usage_limits: {
        Row: {
          ai_commands_count: number | null
          api_calls_count: number | null
          created_at: string | null
          email_sends_count: number | null
          file_uploads_count: number | null
          id: string
          updated_at: string | null
          usage_date: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_commands_count?: number | null
          api_calls_count?: number | null
          created_at?: string | null
          email_sends_count?: number | null
          file_uploads_count?: number | null
          id?: string
          updated_at?: string | null
          usage_date?: string | null
          user_id: string
        }
        Update: {
          ai_commands_count?: number | null
          api_calls_count?: number | null
          created_at?: string | null
          email_sends_count?: number | null
          file_uploads_count?: number | null
          id?: string
          updated_at?: string | null
          usage_date?: string | null
          user_id?: string
        }
        Relationships: []
      }
      data_center_custom_fields: {
        Row: {
          created_at: string
          data_type: string
          description: string | null
          grouping: string
          id: string
          key: string
          label: string
          source_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_type?: string
          description?: string | null
          grouping?: string
          id?: string
          key: string
          label: string
          source_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          data_type?: string
          description?: string | null
          grouping?: string
          id?: string
          key?: string
          label?: string
          source_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_center_custom_fields_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "data_center_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      data_center_field_definitions: {
        Row: {
          created_at: string
          data_type: string
          description: string | null
          grouping: string
          id: string
          key: string
          label: string
          required_for_recouply: boolean
          required_for_roundtrip: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_type: string
          description?: string | null
          grouping: string
          id?: string
          key: string
          label: string
          required_for_recouply?: boolean
          required_for_roundtrip?: boolean
        }
        Update: {
          created_at?: string
          data_type?: string
          description?: string | null
          grouping?: string
          id?: string
          key?: string
          label?: string
          required_for_recouply?: boolean
          required_for_roundtrip?: boolean
        }
        Relationships: []
      }
      data_center_source_field_mappings: {
        Row: {
          confidence_score: number | null
          confirmed_field_key: string | null
          created_at: string
          file_column_name: string
          id: string
          inferred_field_key: string | null
          source_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confidence_score?: number | null
          confirmed_field_key?: string | null
          created_at?: string
          file_column_name: string
          id?: string
          inferred_field_key?: string | null
          source_id: string
          updated_at?: string
        }
        Update: {
          confidence_score?: number | null
          confirmed_field_key?: string | null
          created_at?: string
          file_column_name?: string
          id?: string
          inferred_field_key?: string | null
          source_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_center_source_field_mappings_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "data_center_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      data_center_sources: {
        Row: {
          created_at: string
          description: string | null
          id: string
          organization_id: string | null
          source_name: string
          system_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          organization_id?: string | null
          source_name: string
          system_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          organization_id?: string | null
          source_name?: string
          system_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      data_center_staging_rows: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          match_confidence: number | null
          match_status: string
          matched_customer_id: string | null
          matched_invoice_id: string | null
          normalized_json: Json | null
          raw_json: NonNullable<Json>
          row_index: number
          upload_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          match_confidence?: number | null
          match_status?: string
          matched_customer_id?: string | null
          matched_invoice_id?: string | null
          normalized_json?: Json | null
          raw_json: NonNullable<Json>
          row_index: number
          upload_id: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          match_confidence?: number | null
          match_status?: string
          matched_customer_id?: string | null
          matched_invoice_id?: string | null
          normalized_json?: Json | null
          raw_json?: NonNullable<Json>
          row_index?: number
          upload_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_center_staging_rows_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "data_center_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      data_center_uploads: {
        Row: {
          archived_at: string | null
          created_at: string
          deletion_warning_sent_at: string | null
          error_message: string | null
          file_name: string
          file_type: string
          file_url: string | null
          id: string
          matched_count: number | null
          processed_at: string | null
          processed_count: number | null
          row_count: number | null
          source_id: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          deletion_warning_sent_at?: string | null
          error_message?: string | null
          file_name: string
          file_type: string
          file_url?: string | null
          id?: string
          matched_count?: number | null
          processed_at?: string | null
          processed_count?: number | null
          row_count?: number | null
          source_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          deletion_warning_sent_at?: string | null
          error_message?: string | null
          file_name?: string
          file_type?: string
          file_url?: string | null
          id?: string
          matched_count?: number | null
          processed_at?: string | null
          processed_count?: number | null
          row_count?: number | null
          source_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_center_uploads_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "data_center_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      data_retention_notifications: {
        Row: {
          created_at: string | null
          id: string
          message: string
          notification_type: string
          read_at: string | null
          upload_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          notification_type: string
          read_at?: string | null
          upload_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          notification_type?: string
          read_at?: string | null
          upload_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_retention_notifications_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "data_center_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      debtor_ai_context: {
        Row: {
          additional_context: string | null
          annual_revenue: string | null
          business_relationship: string | null
          communication_preference: string | null
          created_at: string
          debtor_id: string
          decision_maker: string | null
          employee_count: string | null
          financial_health_notes: string | null
          id: string
          industry: string | null
          known_issues: string | null
          organization_id: string | null
          payment_preferences: string | null
          seasonal_patterns: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          additional_context?: string | null
          annual_revenue?: string | null
          business_relationship?: string | null
          communication_preference?: string | null
          created_at?: string
          debtor_id: string
          decision_maker?: string | null
          employee_count?: string | null
          financial_health_notes?: string | null
          id?: string
          industry?: string | null
          known_issues?: string | null
          organization_id?: string | null
          payment_preferences?: string | null
          seasonal_patterns?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          additional_context?: string | null
          annual_revenue?: string | null
          business_relationship?: string | null
          communication_preference?: string | null
          created_at?: string
          debtor_id?: string
          decision_maker?: string | null
          employee_count?: string | null
          financial_health_notes?: string | null
          id?: string
          industry?: string | null
          known_issues?: string | null
          organization_id?: string | null
          payment_preferences?: string | null
          seasonal_patterns?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "debtor_ai_context_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: true
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "debtor_ai_context_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: true
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debtor_ai_context_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      debtor_contacts: {
        Row: {
          created_at: string
          debtor_id: string
          email: string | null
          external_contact_id: string | null
          id: string
          is_demo: boolean
          is_primary: boolean
          name: string
          organization_id: string | null
          outreach_enabled: boolean
          phone: string | null
          source: string
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          debtor_id: string
          email?: string | null
          external_contact_id?: string | null
          id?: string
          is_demo?: boolean
          is_primary?: boolean
          name: string
          organization_id?: string | null
          outreach_enabled?: boolean
          phone?: string | null
          source?: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          debtor_id?: string
          email?: string | null
          external_contact_id?: string | null
          id?: string
          is_demo?: boolean
          is_primary?: boolean
          name?: string
          organization_id?: string | null
          outreach_enabled?: boolean
          phone?: string | null
          source?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "debtor_contacts_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "debtor_contacts_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debtor_contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      debtor_portal_tokens: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      debtor_risk_history: {
        Row: {
          ai_sentiment_score: number | null
          basis_days_observed: number | null
          basis_invoices_count: number | null
          basis_payments_count: number | null
          calculation_details: Json | null
          collections_health_score: number | null
          collections_risk_score: number | null
          created_at: string
          debtor_id: string
          health_tier: string | null
          id: string
          risk_payment_score: number | null
          risk_status_note: string | null
          risk_tier: string | null
          score_components: Json | null
          snapshot_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_sentiment_score?: number | null
          basis_days_observed?: number | null
          basis_invoices_count?: number | null
          basis_payments_count?: number | null
          calculation_details?: Json | null
          collections_health_score?: number | null
          collections_risk_score?: number | null
          created_at?: string
          debtor_id: string
          health_tier?: string | null
          id?: string
          risk_payment_score?: number | null
          risk_status_note?: string | null
          risk_tier?: string | null
          score_components?: Json | null
          snapshot_at?: string
          user_id: string
        }
        Update: {
          ai_sentiment_score?: number | null
          basis_days_observed?: number | null
          basis_invoices_count?: number | null
          basis_payments_count?: number | null
          calculation_details?: Json | null
          collections_health_score?: number | null
          collections_risk_score?: number | null
          created_at?: string
          debtor_id?: string
          health_tier?: string | null
          id?: string
          risk_payment_score?: number | null
          risk_status_note?: string | null
          risk_tier?: string | null
          score_components?: Json | null
          snapshot_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "debtor_risk_history_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "debtor_risk_history_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      debtor_risk_profiles: {
        Row: {
          ai_recommendations: Json | null
          ai_risk_summary: string | null
          avg_days_past_due: number | null
          avg_probability_of_default: number | null
          calculated_at: string
          created_at: string
          debtor_id: string
          engagement_level: string | null
          engagement_risk_impact: string | null
          id: string
          open_invoice_count: number | null
          overall_collectability_score: number | null
          overdue_invoice_count: number | null
          risk_classification: string | null
          total_ecl: number | null
          total_engagement_adjusted_ecl: number | null
          total_open_balance: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_recommendations?: Json | null
          ai_risk_summary?: string | null
          avg_days_past_due?: number | null
          avg_probability_of_default?: number | null
          calculated_at?: string
          created_at?: string
          debtor_id: string
          engagement_level?: string | null
          engagement_risk_impact?: string | null
          id?: string
          open_invoice_count?: number | null
          overall_collectability_score?: number | null
          overdue_invoice_count?: number | null
          risk_classification?: string | null
          total_ecl?: number | null
          total_engagement_adjusted_ecl?: number | null
          total_open_balance?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_recommendations?: Json | null
          ai_risk_summary?: string | null
          avg_days_past_due?: number | null
          avg_probability_of_default?: number | null
          calculated_at?: string
          created_at?: string
          debtor_id?: string
          engagement_level?: string | null
          engagement_risk_impact?: string | null
          id?: string
          open_invoice_count?: number | null
          overall_collectability_score?: number | null
          overdue_invoice_count?: number | null
          risk_classification?: string | null
          total_ecl?: number | null
          total_engagement_adjusted_ecl?: number | null
          total_open_balance?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "debtor_risk_profiles_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: true
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "debtor_risk_profiles_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: true
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      debtors: {
        Row: {
          account_outreach_enabled: boolean | null
          account_outreach_persona: string | null
          account_outreach_tone: number | null
          address: string | null
          address_line1: string | null
          address_line2: string | null
          aging_mix_1_30_pct: number | null
          aging_mix_121_plus_pct: number | null
          aging_mix_31_60_pct: number | null
          aging_mix_61_90_pct: number | null
          aging_mix_91_120_pct: number | null
          aging_mix_current_pct: number | null
          ai_risk_analysis: Json | null
          ai_sentiment_category: string | null
          ai_sentiment_score: number | null
          assigned_campaign_id: string | null
          auto_send_outreach: boolean | null
          avg_days_to_pay: number | null
          avg_response_sentiment: string | null
          avg_risk_score: number | null
          billing_address_line1: string | null
          billing_address_line2: string | null
          billing_city: string | null
          billing_country: string | null
          billing_postal_code: string | null
          billing_state: string | null
          city: string | null
          collection_health_tier: string | null
          collection_intelligence_score: number | null
          collection_score_updated_at: string | null
          collections_health_score: number | null
          collections_risk_score: number | null
          company_name: string
          country: string | null
          created_at: string | null
          credit_assessment_data: Json | null
          credit_limit: number | null
          credit_limit_notes: string | null
          credit_limit_recommendation: number | null
          credit_limit_updated_at: string | null
          crm_account_id: string | null
          crm_account_id_external: string | null
          crm_system: string | null
          current_balance: number | null
          disputed_invoices_count: number | null
          domain: string | null
          duns_number: string | null
          email: string
          email_bounce_count: number | null
          email_status: string | null
          email_status_updated_at: string | null
          external_customer_id: string | null
          external_customer_source: string | null
          external_customer_url: string | null
          external_system: string | null
          health_tier: string | null
          high_risk_invoice_count: number | null
          id: string
          in_payment_plan_invoices_count: number | null
          inbound_email_count: number | null
          industry: string | null
          integration_source: string | null
          intelligence_report: Json | null
          intelligence_report_generated_at: string | null
          is_active: boolean | null
          is_archived: boolean | null
          is_demo: boolean
          last_bounce_reason: string | null
          last_outreach_date: string | null
          last_score_change_reason: string | null
          last_touchpoint_at: string | null
          latitude: number | null
          longitude: number | null
          max_days_past_due: number | null
          max_risk_score: number | null
          name: string
          next_outreach_date: string | null
          notes: string | null
          open_invoices_count: number | null
          organization_id: string | null
          outreach_frequency: string | null
          outreach_frequency_days: number | null
          outreach_paused: boolean | null
          outreach_paused_at: string | null
          outreach_paused_reason: string | null
          outreach_type: string | null
          paydex_rating: string | null
          paydex_score: number | null
          payment_experience_summary: Json | null
          payment_risk_tier: string | null
          payment_score: number | null
          payment_score_last_calculated: string | null
          payment_terms_default: string | null
          payment_trend: string | null
          phone: string | null
          postal_code: string | null
          quickbooks_customer_id: string | null
          quickbooks_sync_token: string | null
          recouply_customer_id: string | null
          reference_id: string
          response_rate: number | null
          risk_last_calculated_at: string | null
          risk_status_note: string | null
          risk_tier: string | null
          risk_tier_detailed: string | null
          sales_rep_alerts_enabled: boolean
          sales_rep_email: string | null
          sales_rep_name: string | null
          sales_rep_user_id: string | null
          score_components: Json | null
          sheet_sync_enabled: boolean
          source_system: string | null
          state: string | null
          stripe_customer_id: string | null
          stripe_customer_linked_at: string | null
          tags: Json | null
          total_open_balance: number | null
          touchpoint_count: number | null
          type: Database["public"]["Enums"]["debtor_type"] | null
          updated_at: string | null
          user_id: string
          written_off_invoices_count: number | null
        }
        ComputedFields: never
        Insert: {
          account_outreach_enabled?: boolean | null
          account_outreach_persona?: string | null
          account_outreach_tone?: number | null
          address?: string | null
          address_line1?: string | null
          address_line2?: string | null
          aging_mix_1_30_pct?: number | null
          aging_mix_121_plus_pct?: number | null
          aging_mix_31_60_pct?: number | null
          aging_mix_61_90_pct?: number | null
          aging_mix_91_120_pct?: number | null
          aging_mix_current_pct?: number | null
          ai_risk_analysis?: Json | null
          ai_sentiment_category?: string | null
          ai_sentiment_score?: number | null
          assigned_campaign_id?: string | null
          auto_send_outreach?: boolean | null
          avg_days_to_pay?: number | null
          avg_response_sentiment?: string | null
          avg_risk_score?: number | null
          billing_address_line1?: string | null
          billing_address_line2?: string | null
          billing_city?: string | null
          billing_country?: string | null
          billing_postal_code?: string | null
          billing_state?: string | null
          city?: string | null
          collection_health_tier?: string | null
          collection_intelligence_score?: number | null
          collection_score_updated_at?: string | null
          collections_health_score?: number | null
          collections_risk_score?: number | null
          company_name: string
          country?: string | null
          created_at?: string | null
          credit_assessment_data?: Json | null
          credit_limit?: number | null
          credit_limit_notes?: string | null
          credit_limit_recommendation?: number | null
          credit_limit_updated_at?: string | null
          crm_account_id?: string | null
          crm_account_id_external?: string | null
          crm_system?: string | null
          current_balance?: number | null
          disputed_invoices_count?: number | null
          domain?: string | null
          duns_number?: string | null
          email: string
          email_bounce_count?: number | null
          email_status?: string | null
          email_status_updated_at?: string | null
          external_customer_id?: string | null
          external_customer_source?: string | null
          external_customer_url?: string | null
          external_system?: string | null
          health_tier?: string | null
          high_risk_invoice_count?: number | null
          id?: string
          in_payment_plan_invoices_count?: number | null
          inbound_email_count?: number | null
          industry?: string | null
          integration_source?: string | null
          intelligence_report?: Json | null
          intelligence_report_generated_at?: string | null
          is_active?: boolean | null
          is_archived?: boolean | null
          is_demo?: boolean
          last_bounce_reason?: string | null
          last_outreach_date?: string | null
          last_score_change_reason?: string | null
          last_touchpoint_at?: string | null
          latitude?: number | null
          longitude?: number | null
          max_days_past_due?: number | null
          max_risk_score?: number | null
          name: string
          next_outreach_date?: string | null
          notes?: string | null
          open_invoices_count?: number | null
          organization_id?: string | null
          outreach_frequency?: string | null
          outreach_frequency_days?: number | null
          outreach_paused?: boolean | null
          outreach_paused_at?: string | null
          outreach_paused_reason?: string | null
          outreach_type?: string | null
          paydex_rating?: string | null
          paydex_score?: number | null
          payment_experience_summary?: Json | null
          payment_risk_tier?: string | null
          payment_score?: number | null
          payment_score_last_calculated?: string | null
          payment_terms_default?: string | null
          payment_trend?: string | null
          phone?: string | null
          postal_code?: string | null
          quickbooks_customer_id?: string | null
          quickbooks_sync_token?: string | null
          recouply_customer_id?: string | null
          reference_id: string
          response_rate?: number | null
          risk_last_calculated_at?: string | null
          risk_status_note?: string | null
          risk_tier?: string | null
          risk_tier_detailed?: string | null
          sales_rep_alerts_enabled?: boolean
          sales_rep_email?: string | null
          sales_rep_name?: string | null
          sales_rep_user_id?: string | null
          score_components?: Json | null
          sheet_sync_enabled?: boolean
          source_system?: string | null
          state?: string | null
          stripe_customer_id?: string | null
          stripe_customer_linked_at?: string | null
          tags?: Json | null
          total_open_balance?: number | null
          touchpoint_count?: number | null
          type?: Database["public"]["Enums"]["debtor_type"] | null
          updated_at?: string | null
          user_id: string
          written_off_invoices_count?: number | null
        }
        Update: {
          account_outreach_enabled?: boolean | null
          account_outreach_persona?: string | null
          account_outreach_tone?: number | null
          address?: string | null
          address_line1?: string | null
          address_line2?: string | null
          aging_mix_1_30_pct?: number | null
          aging_mix_121_plus_pct?: number | null
          aging_mix_31_60_pct?: number | null
          aging_mix_61_90_pct?: number | null
          aging_mix_91_120_pct?: number | null
          aging_mix_current_pct?: number | null
          ai_risk_analysis?: Json | null
          ai_sentiment_category?: string | null
          ai_sentiment_score?: number | null
          assigned_campaign_id?: string | null
          auto_send_outreach?: boolean | null
          avg_days_to_pay?: number | null
          avg_response_sentiment?: string | null
          avg_risk_score?: number | null
          billing_address_line1?: string | null
          billing_address_line2?: string | null
          billing_city?: string | null
          billing_country?: string | null
          billing_postal_code?: string | null
          billing_state?: string | null
          city?: string | null
          collection_health_tier?: string | null
          collection_intelligence_score?: number | null
          collection_score_updated_at?: string | null
          collections_health_score?: number | null
          collections_risk_score?: number | null
          company_name?: string
          country?: string | null
          created_at?: string | null
          credit_assessment_data?: Json | null
          credit_limit?: number | null
          credit_limit_notes?: string | null
          credit_limit_recommendation?: number | null
          credit_limit_updated_at?: string | null
          crm_account_id?: string | null
          crm_account_id_external?: string | null
          crm_system?: string | null
          current_balance?: number | null
          disputed_invoices_count?: number | null
          domain?: string | null
          duns_number?: string | null
          email?: string
          email_bounce_count?: number | null
          email_status?: string | null
          email_status_updated_at?: string | null
          external_customer_id?: string | null
          external_customer_source?: string | null
          external_customer_url?: string | null
          external_system?: string | null
          health_tier?: string | null
          high_risk_invoice_count?: number | null
          id?: string
          in_payment_plan_invoices_count?: number | null
          inbound_email_count?: number | null
          industry?: string | null
          integration_source?: string | null
          intelligence_report?: Json | null
          intelligence_report_generated_at?: string | null
          is_active?: boolean | null
          is_archived?: boolean | null
          is_demo?: boolean
          last_bounce_reason?: string | null
          last_outreach_date?: string | null
          last_score_change_reason?: string | null
          last_touchpoint_at?: string | null
          latitude?: number | null
          longitude?: number | null
          max_days_past_due?: number | null
          max_risk_score?: number | null
          name?: string
          next_outreach_date?: string | null
          notes?: string | null
          open_invoices_count?: number | null
          organization_id?: string | null
          outreach_frequency?: string | null
          outreach_frequency_days?: number | null
          outreach_paused?: boolean | null
          outreach_paused_at?: string | null
          outreach_paused_reason?: string | null
          outreach_type?: string | null
          paydex_rating?: string | null
          paydex_score?: number | null
          payment_experience_summary?: Json | null
          payment_risk_tier?: string | null
          payment_score?: number | null
          payment_score_last_calculated?: string | null
          payment_terms_default?: string | null
          payment_trend?: string | null
          phone?: string | null
          postal_code?: string | null
          quickbooks_customer_id?: string | null
          quickbooks_sync_token?: string | null
          recouply_customer_id?: string | null
          reference_id?: string
          response_rate?: number | null
          risk_last_calculated_at?: string | null
          risk_status_note?: string | null
          risk_tier?: string | null
          risk_tier_detailed?: string | null
          sales_rep_alerts_enabled?: boolean
          sales_rep_email?: string | null
          sales_rep_name?: string | null
          sales_rep_user_id?: string | null
          score_components?: Json | null
          sheet_sync_enabled?: boolean
          source_system?: string | null
          state?: string | null
          stripe_customer_id?: string | null
          stripe_customer_linked_at?: string | null
          tags?: Json | null
          total_open_balance?: number | null
          touchpoint_count?: number | null
          type?: Database["public"]["Enums"]["debtor_type"] | null
          updated_at?: string | null
          user_id?: string
          written_off_invoices_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "debtors_assigned_campaign_id_fkey"
            columns: ["assigned_campaign_id"]
            isOneToOne: false
            referencedRelation: "collection_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debtors_crm_account_id_fkey"
            columns: ["crm_account_id"]
            isOneToOne: false
            referencedRelation: "crm_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debtors_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debtors_sales_rep_user_id_fkey"
            columns: ["sales_rep_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debtors_sales_rep_user_id_fkey"
            columns: ["sales_rep_user_id"]
            isOneToOne: false
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debtors_sales_rep_user_id_fkey"
            columns: ["sales_rep_user_id"]
            isOneToOne: false
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_workspace_state: {
        Row: {
          created_at: string
          entity_counts: NonNullable<Json>
          id: string
          last_insights_at: string | null
          last_reset_at: string | null
          last_seeded_at: string | null
          updated_at: string
          user_id: string
          workspace_exists: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_counts?: NonNullable<Json>
          id?: string
          last_insights_at?: string | null
          last_reset_at?: string | null
          last_seeded_at?: string | null
          updated_at?: string
          user_id: string
          workspace_exists?: boolean
        }
        Update: {
          created_at?: string
          entity_counts?: NonNullable<Json>
          id?: string
          last_insights_at?: string | null
          last_reset_at?: string | null
          last_seeded_at?: string | null
          updated_at?: string
          user_id?: string
          workspace_exists?: boolean
        }
        Relationships: []
      }
      dns_verification_logs: {
        Row: {
          checked_at: string | null
          email_profile_id: string
          error_message: string | null
          id: string
          record_type: string
          verification_result: boolean | null
        }
        ComputedFields: never
        Insert: {
          checked_at?: string | null
          email_profile_id: string
          error_message?: string | null
          id?: string
          record_type: string
          verification_result?: boolean | null
        }
        Update: {
          checked_at?: string | null
          email_profile_id?: string
          error_message?: string | null
          id?: string
          record_type?: string
          verification_result?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "dns_verification_logs_email_profile_id_fkey"
            columns: ["email_profile_id"]
            isOneToOne: false
            referencedRelation: "email_sending_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dns_verification_logs_email_profile_id_fkey"
            columns: ["email_profile_id"]
            isOneToOne: false
            referencedRelation: "email_sending_profiles_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      document_access_log: {
        Row: {
          action: string
          created_at: string
          document_id: string
          id: string
          ip_address: string | null
          metadata: Json | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          document_id: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          document_id?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_access_log_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      document_versions: {
        Row: {
          created_at: string
          document_id: string
          file_name: string
          file_url: string
          id: string
          notes: string | null
          uploaded_by_user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_id: string
          file_name: string
          file_url: string
          id?: string
          notes?: string | null
          uploaded_by_user_id: string
          version: number
        }
        Update: {
          created_at?: string
          document_id?: string
          file_name?: string
          file_url?: string
          id?: string
          notes?: string | null
          uploaded_by_user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          category: Database["public"]["Enums"]["document_category"]
          created_at: string
          debtor_id: string | null
          expires_at: string | null
          file_name: string
          file_size: number | null
          file_type: string
          file_url: string
          id: string
          metadata: Json | null
          notes: string | null
          organization_id: string | null
          public_visible: boolean | null
          status: Database["public"]["Enums"]["document_status"]
          updated_at: string
          uploaded_by_user_id: string
          verified_at: string | null
          verified_by_user_id: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["document_category"]
          created_at?: string
          debtor_id?: string | null
          expires_at?: string | null
          file_name: string
          file_size?: number | null
          file_type: string
          file_url: string
          id?: string
          metadata?: Json | null
          notes?: string | null
          organization_id?: string | null
          public_visible?: boolean | null
          status?: Database["public"]["Enums"]["document_status"]
          updated_at?: string
          uploaded_by_user_id: string
          verified_at?: string | null
          verified_by_user_id?: string | null
          version?: number
        }
        Update: {
          category?: Database["public"]["Enums"]["document_category"]
          created_at?: string
          debtor_id?: string | null
          expires_at?: string | null
          file_name?: string
          file_size?: number | null
          file_type?: string
          file_url?: string
          id?: string
          metadata?: Json | null
          notes?: string | null
          organization_id?: string | null
          public_visible?: boolean | null
          status?: Database["public"]["Enums"]["document_status"]
          updated_at?: string
          uploaded_by_user_id?: string
          verified_at?: string | null
          verified_by_user_id?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "documents_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "documents_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_templates: {
        Row: {
          agent_persona_id: string | null
          aging_bucket: string
          channel: string
          created_at: string
          day_offset: number
          id: string
          message_body_template: string
          status: string
          step_number: number
          subject_template: string | null
          updated_at: string
          user_id: string
          workflow_id: string
          workflow_step_id: string
        }
        ComputedFields: never
        Insert: {
          agent_persona_id?: string | null
          aging_bucket: string
          channel: string
          created_at?: string
          day_offset: number
          id?: string
          message_body_template: string
          status?: string
          step_number: number
          subject_template?: string | null
          updated_at?: string
          user_id: string
          workflow_id: string
          workflow_step_id: string
        }
        Update: {
          agent_persona_id?: string | null
          aging_bucket?: string
          channel?: string
          created_at?: string
          day_offset?: number
          id?: string
          message_body_template?: string
          status?: string
          step_number?: number
          subject_template?: string | null
          updated_at?: string
          user_id?: string
          workflow_id?: string
          workflow_step_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "draft_templates_agent_persona_id_fkey"
            columns: ["agent_persona_id"]
            isOneToOne: false
            referencedRelation: "ai_agent_personas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_templates_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "collection_workflows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_templates_workflow_step_id_fkey"
            columns: ["workflow_step_id"]
            isOneToOne: false
            referencedRelation: "collection_workflow_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      drive_connections: {
        Row: {
          access_token: string | null
          access_token_encrypted: string | null
          created_at: string | null
          folder_id: string | null
          folder_name: string | null
          id: string
          is_active: boolean | null
          last_sync_at: string | null
          needs_reconnect: boolean
          organization_id: string | null
          provider: string
          reconnect_flagged_at: string | null
          reconnect_reason: string | null
          refresh_token: string | null
          refresh_token_encrypted: string | null
          sync_frequency: string | null
          token_expires_at: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          access_token_encrypted?: string | null
          created_at?: string | null
          folder_id?: string | null
          folder_name?: string | null
          id?: string
          is_active?: boolean | null
          last_sync_at?: string | null
          needs_reconnect?: boolean
          organization_id?: string | null
          provider?: string
          reconnect_flagged_at?: string | null
          reconnect_reason?: string | null
          refresh_token?: string | null
          refresh_token_encrypted?: string | null
          sync_frequency?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_token?: string | null
          access_token_encrypted?: string | null
          created_at?: string | null
          folder_id?: string | null
          folder_name?: string | null
          id?: string
          is_active?: boolean | null
          last_sync_at?: string | null
          needs_reconnect?: boolean
          organization_id?: string | null
          provider?: string
          reconnect_flagged_at?: string | null
          reconnect_reason?: string | null
          refresh_token?: string | null
          refresh_token_encrypted?: string | null
          sync_frequency?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "drive_connections_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      early_access_whitelist: {
        Row: {
          email: string
          id: string
          invited_at: string
          invited_by: string | null
          invitee_name: string | null
          inviter_email: string | null
          inviter_name: string | null
          notes: string | null
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          invited_at?: string
          invited_by?: string | null
          invitee_name?: string | null
          inviter_email?: string | null
          inviter_name?: string | null
          notes?: string | null
          used_at?: string | null
        }
        Update: {
          email?: string
          id?: string
          invited_at?: string
          invited_by?: string | null
          invitee_name?: string | null
          inviter_email?: string | null
          inviter_name?: string | null
          notes?: string | null
          used_at?: string | null
        }
        Relationships: []
      }
      email_accounts: {
        Row: {
          access_token_encrypted: string | null
          auth_method: string
          connection_status: string | null
          created_at: string
          display_name: string | null
          dkim_status: string | null
          email_address: string
          email_type: string | null
          error_message: string | null
          id: string
          imap_host: string | null
          imap_password_encrypted: string | null
          imap_port: number | null
          imap_use_tls: boolean | null
          imap_username: string | null
          is_active: boolean | null
          is_primary: boolean | null
          is_verified: boolean | null
          last_successful_send: string | null
          last_sync_at: string | null
          last_verified_at: string | null
          provider: string
          refresh_token_encrypted: string | null
          smtp_host: string | null
          smtp_password_encrypted: string | null
          smtp_port: number | null
          smtp_use_tls: boolean | null
          smtp_username: string | null
          spf_status: string | null
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token_encrypted?: string | null
          auth_method: string
          connection_status?: string | null
          created_at?: string
          display_name?: string | null
          dkim_status?: string | null
          email_address: string
          email_type?: string | null
          error_message?: string | null
          id?: string
          imap_host?: string | null
          imap_password_encrypted?: string | null
          imap_port?: number | null
          imap_use_tls?: boolean | null
          imap_username?: string | null
          is_active?: boolean | null
          is_primary?: boolean | null
          is_verified?: boolean | null
          last_successful_send?: string | null
          last_sync_at?: string | null
          last_verified_at?: string | null
          provider: string
          refresh_token_encrypted?: string | null
          smtp_host?: string | null
          smtp_password_encrypted?: string | null
          smtp_port?: number | null
          smtp_use_tls?: boolean | null
          smtp_username?: string | null
          spf_status?: string | null
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token_encrypted?: string | null
          auth_method?: string
          connection_status?: string | null
          created_at?: string
          display_name?: string | null
          dkim_status?: string | null
          email_address?: string
          email_type?: string | null
          error_message?: string | null
          id?: string
          imap_host?: string | null
          imap_password_encrypted?: string | null
          imap_port?: number | null
          imap_use_tls?: boolean | null
          imap_username?: string | null
          is_active?: boolean | null
          is_primary?: boolean | null
          is_verified?: boolean | null
          last_successful_send?: string | null
          last_sync_at?: string | null
          last_verified_at?: string | null
          provider?: string
          refresh_token_encrypted?: string | null
          smtp_host?: string | null
          smtp_password_encrypted?: string | null
          smtp_port?: number | null
          smtp_use_tls?: boolean | null
          smtp_username?: string | null
          spf_status?: string | null
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      email_activity_log: {
        Row: {
          agent_name: string | null
          clicked_at: string | null
          debtor_id: string | null
          delivered_at: string | null
          failed_at: string | null
          failure_reason: string | null
          id: string
          invoice_id: string | null
          metadata: Json | null
          opened_at: string | null
          organization_id: string | null
          recipient_email: string
          resend_email_id: string | null
          sent_at: string | null
          status: string | null
          subject: string
          template_type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_name?: string | null
          clicked_at?: string | null
          debtor_id?: string | null
          delivered_at?: string | null
          failed_at?: string | null
          failure_reason?: string | null
          id?: string
          invoice_id?: string | null
          metadata?: Json | null
          opened_at?: string | null
          organization_id?: string | null
          recipient_email: string
          resend_email_id?: string | null
          sent_at?: string | null
          status?: string | null
          subject: string
          template_type?: string | null
          user_id: string
        }
        Update: {
          agent_name?: string | null
          clicked_at?: string | null
          debtor_id?: string | null
          delivered_at?: string | null
          failed_at?: string | null
          failure_reason?: string | null
          id?: string
          invoice_id?: string | null
          metadata?: Json | null
          opened_at?: string | null
          organization_id?: string | null
          recipient_email?: string
          resend_email_id?: string | null
          sent_at?: string | null
          status?: string | null
          subject?: string
          template_type?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_activity_log_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "email_activity_log_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_activity_log_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_activity_log_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      email_broadcasts: {
        Row: {
          audience: string
          audience_filter: Json | null
          body_html: string
          body_text: string | null
          campaign_id: string | null
          created_at: string
          created_by: string | null
          failed_count: number | null
          id: string
          scheduled_at: string | null
          sent_at: string | null
          sent_count: number | null
          status: string
          subject: string
          template_id: string | null
          total_recipients: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          audience_filter?: Json | null
          body_html: string
          body_text?: string | null
          campaign_id?: string | null
          created_at?: string
          created_by?: string | null
          failed_count?: number | null
          id?: string
          scheduled_at?: string | null
          sent_at?: string | null
          sent_count?: number | null
          status?: string
          subject: string
          template_id?: string | null
          total_recipients?: number | null
          updated_at?: string
        }
        Update: {
          audience?: string
          audience_filter?: Json | null
          body_html?: string
          body_text?: string | null
          campaign_id?: string | null
          created_at?: string
          created_by?: string | null
          failed_count?: number | null
          id?: string
          scheduled_at?: string | null
          sent_at?: string | null
          sent_count?: number | null
          status?: string
          subject?: string
          template_id?: string | null
          total_recipients?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_broadcasts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "marketing_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_broadcasts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      email_connection_logs: {
        Row: {
          created_at: string
          email_account_id: string
          error_message: string | null
          event_type: string
          id: string
          metadata: Json | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_account_id: string
          error_message?: string | null
          event_type: string
          id?: string
          metadata?: Json | null
          status: string
        }
        Update: {
          created_at?: string
          email_account_id?: string
          error_message?: string | null
          event_type?: string
          id?: string
          metadata?: Json | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_connection_logs_email_account_id_fkey"
            columns: ["email_account_id"]
            isOneToOne: false
            referencedRelation: "email_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_connection_logs_email_account_id_fkey"
            columns: ["email_account_id"]
            isOneToOne: false
            referencedRelation: "email_accounts_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      email_sending_profiles: {
        Row: {
          api_credentials_encrypted: string | null
          bounce_rate: number | null
          created_at: string | null
          dkim_record: string | null
          dkim_validated: boolean | null
          dmarc_record: string | null
          dmarc_validated: boolean | null
          domain: string
          domain_reputation: string | null
          id: string
          is_active: boolean | null
          last_verified_at: string | null
          return_path_record: string | null
          sender_email: string
          sender_name: string
          spam_complaint_rate: number | null
          spf_record: string | null
          spf_validated: boolean | null
          updated_at: string | null
          use_recouply_domain: boolean | null
          user_id: string
          verification_status: string | null
        }
        ComputedFields: never
        Insert: {
          api_credentials_encrypted?: string | null
          bounce_rate?: number | null
          created_at?: string | null
          dkim_record?: string | null
          dkim_validated?: boolean | null
          dmarc_record?: string | null
          dmarc_validated?: boolean | null
          domain: string
          domain_reputation?: string | null
          id?: string
          is_active?: boolean | null
          last_verified_at?: string | null
          return_path_record?: string | null
          sender_email: string
          sender_name: string
          spam_complaint_rate?: number | null
          spf_record?: string | null
          spf_validated?: boolean | null
          updated_at?: string | null
          use_recouply_domain?: boolean | null
          user_id: string
          verification_status?: string | null
        }
        Update: {
          api_credentials_encrypted?: string | null
          bounce_rate?: number | null
          created_at?: string | null
          dkim_record?: string | null
          dkim_validated?: boolean | null
          dmarc_record?: string | null
          dmarc_validated?: boolean | null
          domain?: string
          domain_reputation?: string | null
          id?: string
          is_active?: boolean | null
          last_verified_at?: string | null
          return_path_record?: string | null
          sender_email?: string
          sender_name?: string
          spam_complaint_rate?: number | null
          spf_record?: string | null
          spf_validated?: boolean | null
          updated_at?: string | null
          use_recouply_domain?: boolean | null
          user_id?: string
          verification_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_sending_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sending_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sending_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      email_templates: {
        Row: {
          body_html: string
          body_text: string | null
          category: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          subject_template: string
          template_key: string
          template_name: string
          updated_at: string
          updated_by: string | null
          variables: Json | null
        }
        ComputedFields: never
        Insert: {
          body_html: string
          body_text?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          subject_template: string
          template_key: string
          template_name: string
          updated_at?: string
          updated_by?: string | null
          variables?: Json | null
        }
        Update: {
          body_html?: string
          body_text?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          subject_template?: string
          template_key?: string
          template_name?: string
          updated_at?: string
          updated_by?: string | null
          variables?: Json | null
        }
        Relationships: []
      }
      email_unsubscribes: {
        Row: {
          email: string
          id: string
          reason: string | null
          source: string | null
          token: string | null
          unsubscribed_at: string
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          reason?: string | null
          source?: string | null
          token?: string | null
          unsubscribed_at?: string
        }
        Update: {
          email?: string
          id?: string
          reason?: string | null
          source?: string | null
          token?: string | null
          unsubscribed_at?: string
        }
        Relationships: []
      }
      engagement_scores: {
        Row: {
          broken_promises_count: number | null
          calculated_at: string
          conversation_state: string | null
          created_at: string
          debtor_id: string
          engagement_cadence: string | null
          engagement_score: number
          has_responded: boolean
          id: string
          last_response_date: string | null
          payment_intent_detected: boolean | null
          response_recency_days: number | null
          response_type: string | null
          score_breakdown: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          broken_promises_count?: number | null
          calculated_at?: string
          conversation_state?: string | null
          created_at?: string
          debtor_id: string
          engagement_cadence?: string | null
          engagement_score?: number
          has_responded?: boolean
          id?: string
          last_response_date?: string | null
          payment_intent_detected?: boolean | null
          response_recency_days?: number | null
          response_type?: string | null
          score_breakdown?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          broken_promises_count?: number | null
          calculated_at?: string
          conversation_state?: string | null
          created_at?: string
          debtor_id?: string
          engagement_cadence?: string | null
          engagement_score?: number
          has_responded?: boolean
          id?: string
          last_response_date?: string | null
          payment_intent_detected?: boolean | null
          response_recency_days?: number | null
          response_type?: string | null
          score_breakdown?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "engagement_scores_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: true
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "engagement_scores_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: true
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      google_sheet_templates: {
        Row: {
          column_config: NonNullable<Json>
          connection_id: string | null
          created_at: string
          debtor_id: string | null
          drive_file_id: string
          folder_path: string | null
          id: string
          last_pull_at: string | null
          last_push_at: string | null
          last_synced_at: string | null
          last_synced_row: number | null
          organization_id: string | null
          rows_synced: number | null
          sheet_id: string
          sheet_name: string
          sheet_url: string
          status: string
          sync_direction: string | null
          sync_progress: Json | null
          sync_status: string | null
          template_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          column_config?: NonNullable<Json>
          connection_id?: string | null
          created_at?: string
          debtor_id?: string | null
          drive_file_id: string
          folder_path?: string | null
          id?: string
          last_pull_at?: string | null
          last_push_at?: string | null
          last_synced_at?: string | null
          last_synced_row?: number | null
          organization_id?: string | null
          rows_synced?: number | null
          sheet_id: string
          sheet_name: string
          sheet_url: string
          status?: string
          sync_direction?: string | null
          sync_progress?: Json | null
          sync_status?: string | null
          template_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          column_config?: NonNullable<Json>
          connection_id?: string | null
          created_at?: string
          debtor_id?: string | null
          drive_file_id?: string
          folder_path?: string | null
          id?: string
          last_pull_at?: string | null
          last_push_at?: string | null
          last_synced_at?: string | null
          last_synced_row?: number | null
          organization_id?: string | null
          rows_synced?: number | null
          sheet_id?: string
          sheet_name?: string
          sheet_url?: string
          status?: string
          sync_direction?: string | null
          sync_progress?: Json | null
          sync_status?: string | null
          template_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "google_sheet_templates_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "drive_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "google_sheet_templates_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "drive_connections_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "google_sheet_templates_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "google_sheet_templates_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "google_sheet_templates_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      image_moderation_logs: {
        Row: {
          categories: Json | null
          created_at: string | null
          file_name: string | null
          file_size: number | null
          id: string
          image_purpose: string
          moderation_status: string
          organization_id: string | null
          rejection_reason: string | null
          storage_path: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          categories?: Json | null
          created_at?: string | null
          file_name?: string | null
          file_size?: number | null
          id?: string
          image_purpose: string
          moderation_status: string
          organization_id?: string | null
          rejection_reason?: string | null
          storage_path?: string | null
          user_id?: string | null
        }
        Update: {
          categories?: Json | null
          created_at?: string | null
          file_name?: string | null
          file_size?: number | null
          id?: string
          image_purpose?: string
          moderation_status?: string
          organization_id?: string | null
          rejection_reason?: string | null
          storage_path?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      inbound_emails: {
        Row: {
          action_closed_at: string | null
          action_closed_by: string | null
          action_notes: string | null
          action_status: string | null
          ai_actions: Json | null
          ai_category: string | null
          ai_priority: string | null
          ai_processed_at: string | null
          ai_sentiment: string | null
          ai_sentiment_category: string | null
          ai_sentiment_score: number | null
          ai_summary: string | null
          archived_at: string | null
          archived_reason: string | null
          bcc_emails: Json | null
          cc_emails: Json | null
          created_at: string
          debtor_id: string | null
          email_id: string | null
          error_message: string | null
          event_type: string
          forwarded_at: string | null
          forwarded_to: Json | null
          from_email: string
          from_name: string | null
          html_body: string | null
          id: string
          invoice_id: string | null
          is_archived: boolean | null
          message_id: string
          raw_payload: NonNullable<Json>
          received_at: string | null
          retry_count: number
          sentiment_analyzed_at: string | null
          status: string
          subject: string
          text_body: string | null
          to_emails: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_closed_at?: string | null
          action_closed_by?: string | null
          action_notes?: string | null
          action_status?: string | null
          ai_actions?: Json | null
          ai_category?: string | null
          ai_priority?: string | null
          ai_processed_at?: string | null
          ai_sentiment?: string | null
          ai_sentiment_category?: string | null
          ai_sentiment_score?: number | null
          ai_summary?: string | null
          archived_at?: string | null
          archived_reason?: string | null
          bcc_emails?: Json | null
          cc_emails?: Json | null
          created_at?: string
          debtor_id?: string | null
          email_id?: string | null
          error_message?: string | null
          event_type: string
          forwarded_at?: string | null
          forwarded_to?: Json | null
          from_email: string
          from_name?: string | null
          html_body?: string | null
          id?: string
          invoice_id?: string | null
          is_archived?: boolean | null
          message_id: string
          raw_payload: NonNullable<Json>
          received_at?: string | null
          retry_count?: number
          sentiment_analyzed_at?: string | null
          status?: string
          subject: string
          text_body?: string | null
          to_emails: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          action_closed_at?: string | null
          action_closed_by?: string | null
          action_notes?: string | null
          action_status?: string | null
          ai_actions?: Json | null
          ai_category?: string | null
          ai_priority?: string | null
          ai_processed_at?: string | null
          ai_sentiment?: string | null
          ai_sentiment_category?: string | null
          ai_sentiment_score?: number | null
          ai_summary?: string | null
          archived_at?: string | null
          archived_reason?: string | null
          bcc_emails?: Json | null
          cc_emails?: Json | null
          created_at?: string
          debtor_id?: string | null
          email_id?: string | null
          error_message?: string | null
          event_type?: string
          forwarded_at?: string | null
          forwarded_to?: Json | null
          from_email?: string
          from_name?: string | null
          html_body?: string | null
          id?: string
          invoice_id?: string | null
          is_archived?: boolean | null
          message_id?: string
          raw_payload?: NonNullable<Json>
          received_at?: string | null
          retry_count?: number
          sentiment_analyzed_at?: string | null
          status?: string
          subject?: string
          text_body?: string | null
          to_emails?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inbound_emails_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "inbound_emails_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inbound_emails_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      ingestion_audit_log: {
        Row: {
          created_at: string | null
          event_details: Json | null
          event_type: string
          id: string
          organization_id: string | null
          review_item_id: string | null
          scanned_file_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_details?: Json | null
          event_type: string
          id?: string
          organization_id?: string | null
          review_item_id?: string | null
          scanned_file_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          event_details?: Json | null
          event_type?: string
          id?: string
          organization_id?: string | null
          review_item_id?: string | null
          scanned_file_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ingestion_audit_log_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingestion_audit_log_review_item_id_fkey"
            columns: ["review_item_id"]
            isOneToOne: false
            referencedRelation: "ingestion_review_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingestion_audit_log_scanned_file_id_fkey"
            columns: ["scanned_file_id"]
            isOneToOne: false
            referencedRelation: "ingestion_scanned_files"
            referencedColumns: ["id"]
          },
        ]
      }
      ingestion_review_queue: {
        Row: {
          confidence_breakdown: Json | null
          confidence_score: number | null
          created_at: string | null
          created_debtor_id: string | null
          created_invoice_id: string | null
          debtor_match_confidence: number | null
          duplicate_invoice_id: string | null
          edits_made: Json | null
          extracted_address: string | null
          extracted_amount: number | null
          extracted_billing_email: string | null
          extracted_company_name: string | null
          extracted_debtor_name: string | null
          extracted_due_date: string | null
          extracted_invoice_date: string | null
          extracted_invoice_number: string | null
          extracted_outstanding_balance: number | null
          extracted_po_number: string | null
          id: string
          is_duplicate: boolean | null
          matched_debtor_id: string | null
          organization_id: string | null
          review_notes: string | null
          review_status: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          scanned_file_id: string
          updated_at: string | null
          user_id: string
          validation_errors: Json | null
        }
        ComputedFields: never
        Insert: {
          confidence_breakdown?: Json | null
          confidence_score?: number | null
          created_at?: string | null
          created_debtor_id?: string | null
          created_invoice_id?: string | null
          debtor_match_confidence?: number | null
          duplicate_invoice_id?: string | null
          edits_made?: Json | null
          extracted_address?: string | null
          extracted_amount?: number | null
          extracted_billing_email?: string | null
          extracted_company_name?: string | null
          extracted_debtor_name?: string | null
          extracted_due_date?: string | null
          extracted_invoice_date?: string | null
          extracted_invoice_number?: string | null
          extracted_outstanding_balance?: number | null
          extracted_po_number?: string | null
          id?: string
          is_duplicate?: boolean | null
          matched_debtor_id?: string | null
          organization_id?: string | null
          review_notes?: string | null
          review_status?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scanned_file_id: string
          updated_at?: string | null
          user_id: string
          validation_errors?: Json | null
        }
        Update: {
          confidence_breakdown?: Json | null
          confidence_score?: number | null
          created_at?: string | null
          created_debtor_id?: string | null
          created_invoice_id?: string | null
          debtor_match_confidence?: number | null
          duplicate_invoice_id?: string | null
          edits_made?: Json | null
          extracted_address?: string | null
          extracted_amount?: number | null
          extracted_billing_email?: string | null
          extracted_company_name?: string | null
          extracted_debtor_name?: string | null
          extracted_due_date?: string | null
          extracted_invoice_date?: string | null
          extracted_invoice_number?: string | null
          extracted_outstanding_balance?: number | null
          extracted_po_number?: string | null
          id?: string
          is_duplicate?: boolean | null
          matched_debtor_id?: string | null
          organization_id?: string | null
          review_notes?: string | null
          review_status?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scanned_file_id?: string
          updated_at?: string | null
          user_id?: string
          validation_errors?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "ingestion_review_queue_created_invoice_id_fkey"
            columns: ["created_invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingestion_review_queue_matched_debtor_id_fkey"
            columns: ["matched_debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "ingestion_review_queue_matched_debtor_id_fkey"
            columns: ["matched_debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingestion_review_queue_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingestion_review_queue_scanned_file_id_fkey"
            columns: ["scanned_file_id"]
            isOneToOne: false
            referencedRelation: "ingestion_scanned_files"
            referencedColumns: ["id"]
          },
        ]
      }
      ingestion_scanned_files: {
        Row: {
          archived_at: string | null
          confidence_score: number | null
          connection_id: string
          created_at: string | null
          duplicate_of_invoice_id: string | null
          error_message: string | null
          extraction_result: Json | null
          file_id: string
          file_name: string
          file_size: number | null
          folder_path: string | null
          id: string
          is_archived: boolean | null
          is_duplicate: boolean | null
          mime_type: string | null
          organization_id: string | null
          page_count: number
          processing_completed_at: string | null
          processing_started_at: string | null
          processing_status: string | null
          scan_timestamp: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          confidence_score?: number | null
          connection_id: string
          created_at?: string | null
          duplicate_of_invoice_id?: string | null
          error_message?: string | null
          extraction_result?: Json | null
          file_id: string
          file_name: string
          file_size?: number | null
          folder_path?: string | null
          id?: string
          is_archived?: boolean | null
          is_duplicate?: boolean | null
          mime_type?: string | null
          organization_id?: string | null
          page_count?: number
          processing_completed_at?: string | null
          processing_started_at?: string | null
          processing_status?: string | null
          scan_timestamp?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          archived_at?: string | null
          confidence_score?: number | null
          connection_id?: string
          created_at?: string | null
          duplicate_of_invoice_id?: string | null
          error_message?: string | null
          extraction_result?: Json | null
          file_id?: string
          file_name?: string
          file_size?: number | null
          folder_path?: string | null
          id?: string
          is_archived?: boolean | null
          is_duplicate?: boolean | null
          mime_type?: string | null
          organization_id?: string | null
          page_count?: number
          processing_completed_at?: string | null
          processing_started_at?: string | null
          processing_status?: string | null
          scan_timestamp?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ingestion_scanned_files_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "drive_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingestion_scanned_files_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "drive_connections_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingestion_scanned_files_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ingestion_usage_charges: {
        Row: {
          billed_at: string | null
          billing_period: string
          charge_amount: number
          created_at: string
          file_name: string | null
          id: string
          organization_id: string | null
          page_count: number
          review_item_id: string | null
          scanned_file_id: string | null
          stripe_invoice_item_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          billed_at?: string | null
          billing_period: string
          charge_amount?: number
          created_at?: string
          file_name?: string | null
          id?: string
          organization_id?: string | null
          page_count?: number
          review_item_id?: string | null
          scanned_file_id?: string | null
          stripe_invoice_item_id?: string | null
          user_id: string
        }
        Update: {
          billed_at?: string | null
          billing_period?: string
          charge_amount?: number
          created_at?: string
          file_name?: string | null
          id?: string
          organization_id?: string | null
          page_count?: number
          review_item_id?: string | null
          scanned_file_id?: string | null
          stripe_invoice_item_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ingestion_usage_charges_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_error_dismissals: {
        Row: {
          ai_resolution: Json | null
          created_at: string
          dismissed_at: string
          dismissed_by: string | null
          error_fingerprint: string
          error_type: string
          id: string
          integration_source: string
          reason: string | null
          sample_message: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_resolution?: Json | null
          created_at?: string
          dismissed_at?: string
          dismissed_by?: string | null
          error_fingerprint: string
          error_type: string
          id?: string
          integration_source: string
          reason?: string | null
          sample_message?: string | null
          user_id: string
        }
        Update: {
          ai_resolution?: Json | null
          created_at?: string
          dismissed_at?: string
          dismissed_by?: string | null
          error_fingerprint?: string
          error_type?: string
          id?: string
          integration_source?: string
          reason?: string | null
          sample_message?: string | null
          user_id?: string
        }
        Relationships: []
      }
      integration_sync_settings: {
        Row: {
          auto_sync_enabled: boolean | null
          conflict_resolution: string | null
          created_at: string | null
          id: string
          include_draft: boolean | null
          include_open: boolean | null
          include_paid: boolean | null
          include_voided: boolean | null
          integration_type: string
          last_auto_sync_at: string | null
          last_manual_sync_at: string | null
          next_sync_due_at: string | null
          sync_credits: boolean | null
          sync_customers: boolean | null
          sync_frequency: string | null
          sync_invoices: boolean | null
          sync_payments: boolean | null
          sync_time: string | null
          sync_timezone: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_sync_enabled?: boolean | null
          conflict_resolution?: string | null
          created_at?: string | null
          id?: string
          include_draft?: boolean | null
          include_open?: boolean | null
          include_paid?: boolean | null
          include_voided?: boolean | null
          integration_type: string
          last_auto_sync_at?: string | null
          last_manual_sync_at?: string | null
          next_sync_due_at?: string | null
          sync_credits?: boolean | null
          sync_customers?: boolean | null
          sync_frequency?: string | null
          sync_invoices?: boolean | null
          sync_payments?: boolean | null
          sync_time?: string | null
          sync_timezone?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          auto_sync_enabled?: boolean | null
          conflict_resolution?: string | null
          created_at?: string | null
          id?: string
          include_draft?: boolean | null
          include_open?: boolean | null
          include_paid?: boolean | null
          include_voided?: boolean | null
          integration_type?: string
          last_auto_sync_at?: string | null
          last_manual_sync_at?: string | null
          next_sync_due_at?: string | null
          sync_credits?: boolean | null
          sync_customers?: boolean | null
          sync_frequency?: string | null
          sync_invoices?: boolean | null
          sync_payments?: boolean | null
          sync_time?: string | null
          sync_timezone?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "integration_sync_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integration_sync_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integration_sync_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_toggles: {
        Row: {
          account_id: string
          created_at: string
          enabled_at: string | null
          enabled_by: string | null
          id: string
          integration_key: string
          is_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          enabled_at?: string | null
          enabled_by?: string | null
          id?: string
          integration_key: string
          is_enabled?: boolean
          updated_at?: string
        }
        Update: {
          account_id?: string
          created_at?: string
          enabled_at?: string | null
          enabled_by?: string | null
          id?: string
          integration_key?: string
          is_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      intelligence_run_usage: {
        Row: {
          billable_runs: number
          billing_month: string
          created_at: string
          debtor_id: string
          id: string
          last_run_at: string
          run_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          billable_runs?: number
          billing_month: string
          created_at?: string
          debtor_id: string
          id?: string
          last_run_at?: string
          run_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          billable_runs?: number
          billing_month?: string
          created_at?: string
          debtor_id?: string
          id?: string
          last_run_at?: string
          run_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "intelligence_run_usage_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "intelligence_run_usage_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_data_audit: {
        Row: {
          ai_confidence: number | null
          applied_value: string | null
          created_at: string
          duplicate_of_invoice_id: string | null
          field_name: string
          id: string
          invoice_id: string
          is_overridden: boolean
          notes: string | null
          organization_id: string | null
          source_clm_instance_id: string | null
          source_contract_id: string | null
          source_reference: string | null
          source_schedule_id: string | null
          source_type: string
          source_value: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_confidence?: number | null
          applied_value?: string | null
          created_at?: string
          duplicate_of_invoice_id?: string | null
          field_name: string
          id?: string
          invoice_id: string
          is_overridden?: boolean
          notes?: string | null
          organization_id?: string | null
          source_clm_instance_id?: string | null
          source_contract_id?: string | null
          source_reference?: string | null
          source_schedule_id?: string | null
          source_type: string
          source_value?: string | null
          user_id: string
        }
        Update: {
          ai_confidence?: number | null
          applied_value?: string | null
          created_at?: string
          duplicate_of_invoice_id?: string | null
          field_name?: string
          id?: string
          invoice_id?: string
          is_overridden?: boolean
          notes?: string | null
          organization_id?: string | null
          source_clm_instance_id?: string | null
          source_contract_id?: string | null
          source_reference?: string | null
          source_schedule_id?: string | null
          source_type?: string
          source_value?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_data_audit_duplicate_of_invoice_id_fkey"
            columns: ["duplicate_of_invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_data_audit_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_data_audit_source_contract_id_fkey"
            columns: ["source_contract_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_data_audit_source_schedule_id_fkey"
            columns: ["source_schedule_id"]
            isOneToOne: false
            referencedRelation: "contract_invoice_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_document_attachments: {
        Row: {
          created_at: string
          created_by: string
          document_id: string
          invoice_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          document_id: string
          invoice_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          document_id?: string
          invoice_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_document_attachments_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_document_attachments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_import_errors: {
        Row: {
          error_message: string
          id: string
          import_job_id: string
          raw_row_json: NonNullable<Json>
          row_number: number
        }
        ComputedFields: never
        Insert: {
          error_message: string
          id?: string
          import_job_id: string
          raw_row_json: NonNullable<Json>
          row_number: number
        }
        Update: {
          error_message?: string
          id?: string
          import_job_id?: string
          raw_row_json?: NonNullable<Json>
          row_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_import_errors_import_job_id_fkey"
            columns: ["import_job_id"]
            isOneToOne: false
            referencedRelation: "invoice_import_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_import_jobs: {
        Row: {
          completed_at: string | null
          created_at: string | null
          created_by_user_id: string | null
          error_count: number | null
          error_message: string | null
          file_name: string
          id: string
          mode: string
          status: string
          success_count: number | null
          total_rows: number | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          created_by_user_id?: string | null
          error_count?: number | null
          error_message?: string | null
          file_name: string
          id?: string
          mode: string
          status?: string
          success_count?: number | null
          total_rows?: number | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          created_by_user_id?: string | null
          error_count?: number | null
          error_message?: string | null
          file_name?: string
          id?: string
          mode?: string
          status?: string
          success_count?: number | null
          total_rows?: number | null
        }
        Relationships: []
      }
      invoice_line_items: {
        Row: {
          billing_period: string | null
          created_at: string | null
          description: string
          id: string
          invoice_id: string
          is_demo: boolean
          line_total: number
          line_type: string
          lookup_key: string | null
          pricing_model: string | null
          product_description: string | null
          product_id: string | null
          quantity: number
          sort_order: number
          stripe_price_id: string | null
          stripe_product_id: string | null
          tax_behavior: string | null
          tax_category: string | null
          unit_price: number
          unit_type: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          billing_period?: string | null
          created_at?: string | null
          description: string
          id?: string
          invoice_id: string
          is_demo?: boolean
          line_total: number
          line_type?: string
          lookup_key?: string | null
          pricing_model?: string | null
          product_description?: string | null
          product_id?: string | null
          quantity?: number
          sort_order?: number
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          tax_behavior?: string | null
          tax_category?: string | null
          unit_price: number
          unit_type?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          billing_period?: string | null
          created_at?: string | null
          description?: string
          id?: string
          invoice_id?: string
          is_demo?: boolean
          line_total?: number
          line_type?: string
          lookup_key?: string | null
          pricing_model?: string | null
          product_description?: string | null
          product_id?: string | null
          quantity?: number
          sort_order?: number
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          tax_behavior?: string | null
          tax_category?: string | null
          unit_price?: number
          unit_type?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_line_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_line_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_outreach: {
        Row: {
          bucket_entered_at: string
          completed_at: string | null
          created_at: string | null
          current_bucket: string
          id: string
          invoice_id: string
          is_active: boolean | null
          paused_at: string | null
          step_1_sent_at: string | null
          step_2_sent_at: string | null
          step_3_sent_at: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bucket_entered_at: string
          completed_at?: string | null
          created_at?: string | null
          current_bucket: string
          id?: string
          invoice_id: string
          is_active?: boolean | null
          paused_at?: string | null
          step_1_sent_at?: string | null
          step_2_sent_at?: string | null
          step_3_sent_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          bucket_entered_at?: string
          completed_at?: string | null
          created_at?: string | null
          current_bucket?: string
          id?: string
          invoice_id?: string
          is_active?: boolean | null
          paused_at?: string | null
          step_1_sent_at?: string | null
          step_2_sent_at?: string | null
          step_3_sent_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_outreach_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: true
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_override_log: {
        Row: {
          acknowledged_warning: boolean | null
          created_at: string | null
          field_name: string
          id: string
          integration_source: string | null
          invoice_id: string
          new_value: string | null
          original_value: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_warning?: boolean | null
          created_at?: string | null
          field_name: string
          id?: string
          integration_source?: string | null
          invoice_id: string
          new_value?: string | null
          original_value?: string | null
          user_id: string
        }
        Update: {
          acknowledged_warning?: boolean | null
          created_at?: string | null
          field_name?: string
          id?: string
          integration_source?: string | null
          invoice_id?: string
          new_value?: string | null
          original_value?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_override_log_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_risk_scores: {
        Row: {
          aging_penalty: number | null
          ai_summary: string | null
          behavioral_penalty: number | null
          calculated_at: string
          collectability_score: number
          collectability_tier: string
          created_at: string
          debtor_id: string
          engagement_adjusted_ecl: number | null
          engagement_adjusted_pd: number | null
          engagement_boost: number | null
          expected_credit_loss: number | null
          id: string
          invoice_id: string
          payment_likelihood: string | null
          probability_of_default: number | null
          recommended_action: string | null
          risk_factors: Json | null
          status_penalty: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          aging_penalty?: number | null
          ai_summary?: string | null
          behavioral_penalty?: number | null
          calculated_at?: string
          collectability_score?: number
          collectability_tier?: string
          created_at?: string
          debtor_id: string
          engagement_adjusted_ecl?: number | null
          engagement_adjusted_pd?: number | null
          engagement_boost?: number | null
          expected_credit_loss?: number | null
          id?: string
          invoice_id: string
          payment_likelihood?: string | null
          probability_of_default?: number | null
          recommended_action?: string | null
          risk_factors?: Json | null
          status_penalty?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          aging_penalty?: number | null
          ai_summary?: string | null
          behavioral_penalty?: number | null
          calculated_at?: string
          collectability_score?: number
          collectability_tier?: string
          created_at?: string
          debtor_id?: string
          engagement_adjusted_ecl?: number | null
          engagement_adjusted_pd?: number | null
          engagement_boost?: number | null
          expected_credit_loss?: number | null
          id?: string
          invoice_id?: string
          payment_likelihood?: string | null
          probability_of_default?: number | null
          recommended_action?: string | null
          risk_factors?: Json | null
          status_penalty?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_risk_scores_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "invoice_risk_scores_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_risk_scores_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: true
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_status_update_errors: {
        Row: {
          error_message: string
          id: string
          raw_row_json: NonNullable<Json>
          row_number: number
          status_update_job_id: string
        }
        ComputedFields: never
        Insert: {
          error_message: string
          id?: string
          raw_row_json: NonNullable<Json>
          row_number: number
          status_update_job_id: string
        }
        Update: {
          error_message?: string
          id?: string
          raw_row_json?: NonNullable<Json>
          row_number?: number
          status_update_job_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_status_update_errors_status_update_job_id_fkey"
            columns: ["status_update_job_id"]
            isOneToOne: false
            referencedRelation: "invoice_status_update_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_status_update_jobs: {
        Row: {
          completed_at: string | null
          created_at: string | null
          created_by_user_id: string | null
          error_count: number | null
          error_message: string | null
          file_name: string
          id: string
          status: string
          success_count: number | null
          total_rows: number | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          created_by_user_id?: string | null
          error_count?: number | null
          error_message?: string | null
          file_name: string
          id?: string
          status?: string
          success_count?: number | null
          total_rows?: number | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          created_by_user_id?: string | null
          error_count?: number | null
          error_message?: string | null
          file_name?: string
          id?: string
          status?: string
          success_count?: number | null
          total_rows?: number | null
        }
        Relationships: []
      }
      invoice_sync_conflicts: {
        Row: {
          conflicts: NonNullable<Json>
          created_at: string | null
          id: string
          integration_source: string
          invoice_id: string
          resolved: boolean | null
          resolved_at: string | null
          resolved_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conflicts?: NonNullable<Json>
          created_at?: string | null
          id?: string
          integration_source: string
          invoice_id: string
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          user_id: string
        }
        Update: {
          conflicts?: NonNullable<Json>
          created_at?: string | null
          id?: string
          integration_source?: string
          invoice_id?: string
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_sync_conflicts_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_templates: {
        Row: {
          company_address: string | null
          company_phone: string | null
          company_website: string | null
          created_at: string
          font_style: string | null
          footer_note: string | null
          header_color: string | null
          id: string
          payment_instructions_check: string | null
          payment_instructions_wire: string | null
          qr_code_cashapp_url: string | null
          qr_code_paypal_url: string | null
          qr_code_stripe_url: string | null
          qr_code_venmo_url: string | null
          show_logo: boolean | null
          show_notes: boolean | null
          show_payment_instructions: boolean | null
          show_payment_qr_codes: boolean | null
          show_po_number: boolean | null
          show_sales_rep: boolean | null
          show_ship_to: boolean | null
          show_tax: boolean | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_address?: string | null
          company_phone?: string | null
          company_website?: string | null
          created_at?: string
          font_style?: string | null
          footer_note?: string | null
          header_color?: string | null
          id?: string
          payment_instructions_check?: string | null
          payment_instructions_wire?: string | null
          qr_code_cashapp_url?: string | null
          qr_code_paypal_url?: string | null
          qr_code_stripe_url?: string | null
          qr_code_venmo_url?: string | null
          show_logo?: boolean | null
          show_notes?: boolean | null
          show_payment_instructions?: boolean | null
          show_payment_qr_codes?: boolean | null
          show_po_number?: boolean | null
          show_sales_rep?: boolean | null
          show_ship_to?: boolean | null
          show_tax?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          company_address?: string | null
          company_phone?: string | null
          company_website?: string | null
          created_at?: string
          font_style?: string | null
          footer_note?: string | null
          header_color?: string | null
          id?: string
          payment_instructions_check?: string | null
          payment_instructions_wire?: string | null
          qr_code_cashapp_url?: string | null
          qr_code_paypal_url?: string | null
          qr_code_stripe_url?: string | null
          qr_code_venmo_url?: string | null
          show_logo?: boolean | null
          show_notes?: boolean | null
          show_payment_instructions?: boolean | null
          show_payment_qr_codes?: boolean | null
          show_po_number?: boolean | null
          show_sales_rep?: boolean | null
          show_ship_to?: boolean | null
          show_tax?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      invoice_transactions: {
        Row: {
          amount: number
          balance_after: number | null
          created_at: string
          created_by: string | null
          external_transaction_id: string | null
          id: string
          invoice_id: string
          metadata: Json | null
          notes: string | null
          organization_id: string | null
          payment_method: string | null
          reason: string | null
          reference_number: string | null
          source_system: string | null
          sync_log_id: string | null
          transaction_date: string
          transaction_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after?: number | null
          created_at?: string
          created_by?: string | null
          external_transaction_id?: string | null
          id?: string
          invoice_id: string
          metadata?: Json | null
          notes?: string | null
          organization_id?: string | null
          payment_method?: string | null
          reason?: string | null
          reference_number?: string | null
          source_system?: string | null
          sync_log_id?: string | null
          transaction_date?: string
          transaction_type: string
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number | null
          created_at?: string
          created_by?: string | null
          external_transaction_id?: string | null
          id?: string
          invoice_id?: string
          metadata?: Json | null
          notes?: string | null
          organization_id?: string | null
          payment_method?: string | null
          reason?: string | null
          reference_number?: string | null
          source_system?: string | null
          sync_log_id?: string | null
          transaction_date?: string
          transaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_transactions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_transactions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_transactions_sync_log_id_fkey"
            columns: ["sync_log_id"]
            isOneToOne: false
            referencedRelation: "stripe_sync_log"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_usage: {
        Row: {
          created_at: string | null
          credit_allowance: number | null
          id: string
          included_invoices_used: number
          last_updated_at: string | null
          live_contract_count: number
          live_contract_credits: number
          metering_version: number
          month: string
          monthly_invoice_count: number
          overage_charges_total: number
          overage_invoices: number
          prepaid_credits_used: number
          user_id: string
          wallet_metered_credits: number
          wallet_overage_credits: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          credit_allowance?: number | null
          id?: string
          included_invoices_used?: number
          last_updated_at?: string | null
          live_contract_count?: number
          live_contract_credits?: number
          metering_version?: number
          month: string
          monthly_invoice_count?: number
          overage_charges_total?: number
          overage_invoices?: number
          prepaid_credits_used?: number
          user_id: string
          wallet_metered_credits?: number
          wallet_overage_credits?: number
        }
        Update: {
          created_at?: string | null
          credit_allowance?: number | null
          id?: string
          included_invoices_used?: number
          last_updated_at?: string | null
          live_contract_count?: number
          live_contract_credits?: number
          metering_version?: number
          month?: string
          monthly_invoice_count?: number
          overage_charges_total?: number
          overage_invoices?: number
          prepaid_credits_used?: number
          user_id?: string
          wallet_metered_credits?: number
          wallet_overage_credits?: number
        }
        Relationships: []
      }
      invoice_usage_activity: {
        Row: {
          account_id: string
          actor_id: string | null
          actor_kind: string
          actor_name: string | null
          amount: number | null
          balance: number | null
          currency: string
          event_type: string
          historical: boolean
          id: string
          invoice_id: string
          invoice_number: string | null
          month: string
          notes: string | null
          occurred_at: string
          payment_method: string | null
          previous_balance: number | null
          previous_status: string | null
          reason: string | null
          reference_number: string | null
          source: string | null
          status: string | null
          transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          actor_id?: string | null
          actor_kind: string
          actor_name?: string | null
          amount?: number | null
          balance?: number | null
          currency?: string
          event_type: string
          historical?: boolean
          id?: string
          invoice_id: string
          invoice_number?: string | null
          month: string
          notes?: string | null
          occurred_at?: string
          payment_method?: string | null
          previous_balance?: number | null
          previous_status?: string | null
          reason?: string | null
          reference_number?: string | null
          source?: string | null
          status?: string | null
          transaction_id?: string | null
        }
        Update: {
          account_id?: string
          actor_id?: string | null
          actor_kind?: string
          actor_name?: string | null
          amount?: number | null
          balance?: number | null
          currency?: string
          event_type?: string
          historical?: boolean
          id?: string
          invoice_id?: string
          invoice_number?: string | null
          month?: string
          notes?: string | null
          occurred_at?: string
          payment_method?: string | null
          previous_balance?: number | null
          previous_status?: string | null
          reason?: string | null
          reference_number?: string | null
          source?: string | null
          status?: string | null
          transaction_id?: string | null
        }
        Relationships: []
      }
      invoice_usage_entries: {
        Row: {
          account_id: string
          currency: string
          entry_reason: string
          first_counted_at: string
          id: string
          invoice_id: string
          invoice_number: string | null
          month: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          currency?: string
          entry_reason: string
          first_counted_at?: string
          id?: string
          invoice_id: string
          invoice_number?: string | null
          month: string
        }
        Update: {
          account_id?: string
          currency?: string
          entry_reason?: string
          first_counted_at?: string
          id?: string
          invoice_id?: string
          invoice_number?: string | null
          month?: string
        }
        Relationships: []
      }
      invoices: {
        Row: {
          aging_bucket: string | null
          amount: number
          amount_original: number | null
          amount_outstanding: number | null
          billing_frequency: string | null
          billing_period_end: string | null
          billing_period_start: string | null
          bucket_entered_at: string | null
          converted_at: string | null
          converted_from_source: string | null
          created_at: string | null
          currency: string | null
          custom_template_body: string | null
          custom_template_subject: string | null
          data_center_upload_id: string | null
          debtor_id: string
          due_date: string
          external_invoice_id: string | null
          external_link: string | null
          has_local_overrides: boolean | null
          id: string
          integration_id: string | null
          integration_source: string | null
          integration_url: string | null
          invoice_number: string
          is_archived: boolean | null
          is_collectible: boolean | null
          is_demo: boolean
          is_new_from_sync: boolean | null
          is_on_payment_plan: boolean | null
          is_overage: boolean | null
          issue_date: string
          last_contact_date: string | null
          last_contacted_at: string | null
          last_synced_at: string | null
          next_billing_date: string | null
          next_contact_date: string | null
          normalized_status: string | null
          notes: string | null
          organization_id: string | null
          original_amount: number | null
          original_due_date: string | null
          outreach_paused: boolean | null
          outreach_paused_at: string | null
          outreach_paused_reason: string | null
          override_count: number | null
          paid_date: string | null
          payment_date: string | null
          payment_method: string | null
          payment_origin: string | null
          payment_plan_id: string | null
          payment_terms: string | null
          payment_terms_days: number | null
          po_number: string | null
          posted_at: string | null
          posted_by: string | null
          posting_state: string
          processing_fee_amount: number
          processing_fee_percent: number
          product_description: string | null
          promise_to_pay_amount: number | null
          promise_to_pay_date: string | null
          public_token: string
          pushed_to_stripe_at: string | null
          quickbooks_doc_number: string | null
          quickbooks_invoice_id: string | null
          reference_id: string
          source_clm_instance_id: string | null
          source_contract_id: string | null
          source_contract_schedule_id: string | null
          source_origin: string | null
          source_system: string | null
          status: Database["public"]["Enums"]["invoice_status"] | null
          stripe_customer_id: string | null
          stripe_hosted_url: string | null
          stripe_invoice_id: string | null
          stripe_push_error: string | null
          stripe_push_status: string | null
          subtotal: number | null
          subtotal_amount: number | null
          sync_log_id: string | null
          tax_amount: number | null
          terminal_reason: string | null
          total_amount: number | null
          updated_at: string | null
          use_custom_template: boolean | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          aging_bucket?: string | null
          amount: number
          amount_original?: number | null
          amount_outstanding?: number | null
          billing_frequency?: string | null
          billing_period_end?: string | null
          billing_period_start?: string | null
          bucket_entered_at?: string | null
          converted_at?: string | null
          converted_from_source?: string | null
          created_at?: string | null
          currency?: string | null
          custom_template_body?: string | null
          custom_template_subject?: string | null
          data_center_upload_id?: string | null
          debtor_id: string
          due_date: string
          external_invoice_id?: string | null
          external_link?: string | null
          has_local_overrides?: boolean | null
          id?: string
          integration_id?: string | null
          integration_source?: string | null
          integration_url?: string | null
          invoice_number: string
          is_archived?: boolean | null
          is_collectible?: boolean | null
          is_demo?: boolean
          is_new_from_sync?: boolean | null
          is_on_payment_plan?: boolean | null
          is_overage?: boolean | null
          issue_date: string
          last_contact_date?: string | null
          last_contacted_at?: string | null
          last_synced_at?: string | null
          next_billing_date?: string | null
          next_contact_date?: string | null
          normalized_status?: string | null
          notes?: string | null
          organization_id?: string | null
          original_amount?: number | null
          original_due_date?: string | null
          outreach_paused?: boolean | null
          outreach_paused_at?: string | null
          outreach_paused_reason?: string | null
          override_count?: number | null
          paid_date?: string | null
          payment_date?: string | null
          payment_method?: string | null
          payment_origin?: string | null
          payment_plan_id?: string | null
          payment_terms?: string | null
          payment_terms_days?: number | null
          po_number?: string | null
          posted_at?: string | null
          posted_by?: string | null
          posting_state?: string
          processing_fee_amount?: number
          processing_fee_percent?: number
          product_description?: string | null
          promise_to_pay_amount?: number | null
          promise_to_pay_date?: string | null
          public_token?: string
          pushed_to_stripe_at?: string | null
          quickbooks_doc_number?: string | null
          quickbooks_invoice_id?: string | null
          reference_id: string
          source_clm_instance_id?: string | null
          source_contract_id?: string | null
          source_contract_schedule_id?: string | null
          source_origin?: string | null
          source_system?: string | null
          status?: Database["public"]["Enums"]["invoice_status"] | null
          stripe_customer_id?: string | null
          stripe_hosted_url?: string | null
          stripe_invoice_id?: string | null
          stripe_push_error?: string | null
          stripe_push_status?: string | null
          subtotal?: number | null
          subtotal_amount?: number | null
          sync_log_id?: string | null
          tax_amount?: number | null
          terminal_reason?: string | null
          total_amount?: number | null
          updated_at?: string | null
          use_custom_template?: boolean | null
          user_id: string
        }
        Update: {
          aging_bucket?: string | null
          amount?: number
          amount_original?: number | null
          amount_outstanding?: number | null
          billing_frequency?: string | null
          billing_period_end?: string | null
          billing_period_start?: string | null
          bucket_entered_at?: string | null
          converted_at?: string | null
          converted_from_source?: string | null
          created_at?: string | null
          currency?: string | null
          custom_template_body?: string | null
          custom_template_subject?: string | null
          data_center_upload_id?: string | null
          debtor_id?: string
          due_date?: string
          external_invoice_id?: string | null
          external_link?: string | null
          has_local_overrides?: boolean | null
          id?: string
          integration_id?: string | null
          integration_source?: string | null
          integration_url?: string | null
          invoice_number?: string
          is_archived?: boolean | null
          is_collectible?: boolean | null
          is_demo?: boolean
          is_new_from_sync?: boolean | null
          is_on_payment_plan?: boolean | null
          is_overage?: boolean | null
          issue_date?: string
          last_contact_date?: string | null
          last_contacted_at?: string | null
          last_synced_at?: string | null
          next_billing_date?: string | null
          next_contact_date?: string | null
          normalized_status?: string | null
          notes?: string | null
          organization_id?: string | null
          original_amount?: number | null
          original_due_date?: string | null
          outreach_paused?: boolean | null
          outreach_paused_at?: string | null
          outreach_paused_reason?: string | null
          override_count?: number | null
          paid_date?: string | null
          payment_date?: string | null
          payment_method?: string | null
          payment_origin?: string | null
          payment_plan_id?: string | null
          payment_terms?: string | null
          payment_terms_days?: number | null
          po_number?: string | null
          posted_at?: string | null
          posted_by?: string | null
          posting_state?: string
          processing_fee_amount?: number
          processing_fee_percent?: number
          product_description?: string | null
          promise_to_pay_amount?: number | null
          promise_to_pay_date?: string | null
          public_token?: string
          pushed_to_stripe_at?: string | null
          quickbooks_doc_number?: string | null
          quickbooks_invoice_id?: string | null
          reference_id?: string
          source_clm_instance_id?: string | null
          source_contract_id?: string | null
          source_contract_schedule_id?: string | null
          source_origin?: string | null
          source_system?: string | null
          status?: Database["public"]["Enums"]["invoice_status"] | null
          stripe_customer_id?: string | null
          stripe_hosted_url?: string | null
          stripe_invoice_id?: string | null
          stripe_push_error?: string | null
          stripe_push_status?: string | null
          subtotal?: number | null
          subtotal_amount?: number | null
          sync_log_id?: string | null
          tax_amount?: number | null
          terminal_reason?: string | null
          total_amount?: number | null
          updated_at?: string | null
          use_custom_template?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_data_center_upload_id_fkey"
            columns: ["data_center_upload_id"]
            isOneToOne: false
            referencedRelation: "data_center_uploads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "invoices_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_payment_plan_id_fkey"
            columns: ["payment_plan_id"]
            isOneToOne: false
            referencedRelation: "payment_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_source_contract_id_fkey"
            columns: ["source_contract_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_source_contract_schedule_id_fkey"
            columns: ["source_contract_schedule_id"]
            isOneToOne: false
            referencedRelation: "contract_invoice_schedules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_sync_log_id_fkey"
            columns: ["sync_log_id"]
            isOneToOne: false
            referencedRelation: "stripe_sync_log"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_campaign_progress: {
        Row: {
          assigned_at: string
          campaign_id: string
          created_at: string
          current_step: number
          id: string
          lead_id: string
          next_send_at: string | null
          status: string
          step_0_sent_at: string | null
          step_1_sent_at: string | null
          step_2_sent_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          campaign_id: string
          created_at?: string
          current_step?: number
          id?: string
          lead_id: string
          next_send_at?: string | null
          status?: string
          step_0_sent_at?: string | null
          step_1_sent_at?: string | null
          step_2_sent_at?: string | null
          updated_at?: string
        }
        Update: {
          assigned_at?: string
          campaign_id?: string
          created_at?: string
          current_step?: number
          id?: string
          lead_id?: string
          next_send_at?: string | null
          status?: string
          step_0_sent_at?: string | null
          step_1_sent_at?: string | null
          step_2_sent_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_campaign_progress_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "marketing_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_campaign_progress_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "marketing_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      linkedin_post_events: {
        Row: {
          actor_id: string
          created_at: string
          event: string
          from_status: string | null
          id: string
          post_id: string
          to_status: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          event: string
          from_status?: string | null
          id?: string
          post_id: string
          to_status: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          event?: string
          from_status?: string | null
          id?: string
          post_id?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "linkedin_post_events_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "linkedin_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      linkedin_posts: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          body: string
          created_at: string
          created_by: string
          id: string
          image_url: string | null
          published_at: string | null
          published_url: string | null
          scheduled_at: string | null
          source_title: string | null
          source_url: string | null
          status: string
          title: string
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string
          created_at?: string
          created_by: string
          id?: string
          image_url?: string | null
          published_at?: string | null
          published_url?: string | null
          scheduled_at?: string | null
          source_title?: string | null
          source_url?: string | null
          status?: string
          title: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          image_url?: string | null
          published_at?: string | null
          published_url?: string | null
          scheduled_at?: string | null
          source_title?: string | null
          source_url?: string | null
          status?: string
          title?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      live_contract_audit_log: {
        Row: {
          account_id: string
          created_at: string
          event_details: Json | null
          event_type: string
          id: string
          import_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          event_details?: Json | null
          event_type: string
          id?: string
          import_id?: string | null
          user_id?: string | null
        }
        Update: {
          account_id?: string
          created_at?: string
          event_details?: Json | null
          event_type?: string
          id?: string
          import_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "live_contract_audit_log_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      live_contract_checklist_items: {
        Row: {
          account_id: string
          created_at: string
          evidence: string | null
          id: string
          import_id: string
          item_key: string
          notes: string | null
          source: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          evidence?: string | null
          id?: string
          import_id: string
          item_key: string
          notes?: string | null
          source?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_id?: string
          created_at?: string
          evidence?: string | null
          id?: string
          import_id?: string
          item_key?: string
          notes?: string | null
          source?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "live_contract_checklist_items_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      live_contract_drive_folders: {
        Row: {
          account_id: string
          connection_id: string
          created_at: string
          folder_id: string
          folder_name: string | null
          id: string
          is_active: boolean
          last_scanned_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          connection_id: string
          created_at?: string
          folder_id: string
          folder_name?: string | null
          id?: string
          is_active?: boolean
          last_scanned_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string
          connection_id?: string
          created_at?: string
          folder_id?: string
          folder_name?: string | null
          id?: string
          is_active?: boolean
          last_scanned_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      live_contract_extracted_fields: {
        Row: {
          account_id: string
          approved: boolean
          confidence: number | null
          created_at: string
          edited_by_user: string | null
          extraction_id: string
          field_group: string
          field_key: string
          field_value: string | null
          field_value_json: Json | null
          id: string
          import_id: string
          page_ref: string | null
          source_snippet: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          approved?: boolean
          confidence?: number | null
          created_at?: string
          edited_by_user?: string | null
          extraction_id: string
          field_group: string
          field_key: string
          field_value?: string | null
          field_value_json?: Json | null
          id?: string
          import_id: string
          page_ref?: string | null
          source_snippet?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string
          approved?: boolean
          confidence?: number | null
          created_at?: string
          edited_by_user?: string | null
          extraction_id?: string
          field_group?: string
          field_key?: string
          field_value?: string | null
          field_value_json?: Json | null
          id?: string
          import_id?: string
          page_ref?: string | null
          source_snippet?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_contract_extracted_fields_extraction_id_fkey"
            columns: ["extraction_id"]
            isOneToOne: false
            referencedRelation: "live_contract_extractions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_contract_extracted_fields_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      live_contract_extractions: {
        Row: {
          account_id: string
          ai_response: Json | null
          extracted_at: string
          id: string
          import_id: string
          model: string | null
          raw_text: string | null
          tokens_used: number | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          ai_response?: Json | null
          extracted_at?: string
          id?: string
          import_id: string
          model?: string | null
          raw_text?: string | null
          tokens_used?: number | null
        }
        Update: {
          account_id?: string
          ai_response?: Json | null
          extracted_at?: string
          id?: string
          import_id?: string
          model?: string | null
          raw_text?: string | null
          tokens_used?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "live_contract_extractions_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      live_contract_imports: {
        Row: {
          account_id: string
          agreement_number: string | null
          awaiting_primary: boolean
          classified_at: string | null
          confidence: number | null
          contract_name: string | null
          contract_type: string | null
          contract_value: number | null
          created_at: string
          debtor_id: string | null
          document_type: string | null
          document_type_confidence: number | null
          document_version: string | null
          drive_file_id: string | null
          duplicate_of: string | null
          effective_date: string | null
          error: string | null
          extracted_customer_jsonb: Json | null
          file_name: string
          file_size: number | null
          folder_id: string | null
          id: string
          industry: string | null
          is_demo: boolean
          metrics_computed_at: string | null
          metrics_jsonb: Json | null
          mime_type: string | null
          nicolas_line_review_ack_at: string | null
          parent_import_id: string | null
          primary_role: string | null
          product_description: string | null
          progress_pct: number | null
          published_at: string | null
          scan_job_id: string | null
          source: string
          staged_fields: Json | null
          staging_completed_at: string | null
          staging_status: string
          status: string
          storage_path: string | null
          superseded_at: string | null
          superseded_by_id: string | null
          supersedes_reason: string | null
          term_end_date: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          agreement_number?: string | null
          awaiting_primary?: boolean
          classified_at?: string | null
          confidence?: number | null
          contract_name?: string | null
          contract_type?: string | null
          contract_value?: number | null
          created_at?: string
          debtor_id?: string | null
          document_type?: string | null
          document_type_confidence?: number | null
          document_version?: string | null
          drive_file_id?: string | null
          duplicate_of?: string | null
          effective_date?: string | null
          error?: string | null
          extracted_customer_jsonb?: Json | null
          file_name: string
          file_size?: number | null
          folder_id?: string | null
          id?: string
          industry?: string | null
          is_demo?: boolean
          metrics_computed_at?: string | null
          metrics_jsonb?: Json | null
          mime_type?: string | null
          nicolas_line_review_ack_at?: string | null
          parent_import_id?: string | null
          primary_role?: string | null
          product_description?: string | null
          progress_pct?: number | null
          published_at?: string | null
          scan_job_id?: string | null
          source: string
          staged_fields?: Json | null
          staging_completed_at?: string | null
          staging_status?: string
          status?: string
          storage_path?: string | null
          superseded_at?: string | null
          superseded_by_id?: string | null
          supersedes_reason?: string | null
          term_end_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string
          agreement_number?: string | null
          awaiting_primary?: boolean
          classified_at?: string | null
          confidence?: number | null
          contract_name?: string | null
          contract_type?: string | null
          contract_value?: number | null
          created_at?: string
          debtor_id?: string | null
          document_type?: string | null
          document_type_confidence?: number | null
          document_version?: string | null
          drive_file_id?: string | null
          duplicate_of?: string | null
          effective_date?: string | null
          error?: string | null
          extracted_customer_jsonb?: Json | null
          file_name?: string
          file_size?: number | null
          folder_id?: string | null
          id?: string
          industry?: string | null
          is_demo?: boolean
          metrics_computed_at?: string | null
          metrics_jsonb?: Json | null
          mime_type?: string | null
          nicolas_line_review_ack_at?: string | null
          parent_import_id?: string | null
          primary_role?: string | null
          product_description?: string | null
          progress_pct?: number | null
          published_at?: string | null
          scan_job_id?: string | null
          source?: string
          staged_fields?: Json | null
          staging_completed_at?: string | null
          staging_status?: string
          status?: string
          storage_path?: string | null
          superseded_at?: string | null
          superseded_by_id?: string | null
          supersedes_reason?: string | null
          term_end_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_contract_imports_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_contract_imports_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "live_contract_drive_folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_contract_imports_parent_import_id_fkey"
            columns: ["parent_import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_contract_imports_scan_job_id_fkey"
            columns: ["scan_job_id"]
            isOneToOne: false
            referencedRelation: "live_contract_scan_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_contract_imports_superseded_by_id_fkey"
            columns: ["superseded_by_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      live_contract_links: {
        Row: {
          account_id: string
          created_at: string
          created_by: string
          id: string
          link_type: string
          linked_import_id: string
          notes: string | null
          primary_import_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          created_by: string
          id?: string
          link_type?: string
          linked_import_id: string
          notes?: string | null
          primary_import_id: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          created_at?: string
          created_by?: string
          id?: string
          link_type?: string
          linked_import_id?: string
          notes?: string | null
          primary_import_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_contract_links_linked_import_id_fkey"
            columns: ["linked_import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_contract_links_primary_import_id_fkey"
            columns: ["primary_import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      live_contract_review_queue: {
        Row: {
          account_id: string
          assigned_to: string | null
          created_at: string
          id: string
          import_id: string
          notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          assigned_to?: string | null
          created_at?: string
          id?: string
          import_id: string
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          assigned_to?: string | null
          created_at?: string
          id?: string
          import_id?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_contract_review_queue_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: true
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      live_contract_scan_jobs: {
        Row: {
          account_id: string
          completed_at: string | null
          created_at: string
          error: string | null
          files_duplicate: number
          files_found: number
          files_new: number
          folder_id: string | null
          id: string
          started_at: string | null
          status: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          completed_at?: string | null
          created_at?: string
          error?: string | null
          files_duplicate?: number
          files_found?: number
          files_new?: number
          folder_id?: string | null
          id?: string
          started_at?: string | null
          status?: string
          triggered_by?: string | null
        }
        Update: {
          account_id?: string
          completed_at?: string | null
          created_at?: string
          error?: string | null
          files_duplicate?: number
          files_found?: number
          files_new?: number
          folder_id?: string | null
          id?: string
          started_at?: string | null
          status?: string
          triggered_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "live_contract_scan_jobs_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "live_contract_drive_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      live_contract_supporting_docs: {
        Row: {
          account_id: string
          created_at: string
          doc_type: string
          file_name: string
          file_size: number | null
          id: string
          import_id: string
          mime_type: string | null
          notes: string | null
          storage_path: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          doc_type?: string
          file_name: string
          file_size?: number | null
          id?: string
          import_id: string
          mime_type?: string | null
          notes?: string | null
          storage_path: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          account_id?: string
          created_at?: string
          doc_type?: string
          file_name?: string
          file_size?: number | null
          id?: string
          import_id?: string
          mime_type?: string | null
          notes?: string | null
          storage_path?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "live_contract_supporting_docs_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      live_contract_usage_entries: {
        Row: {
          account_id: string
          contract_id: string
          entry_reason: string
          first_counted_at: string
          id: string
          month: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          contract_id: string
          entry_reason?: string
          first_counted_at?: string
          id?: string
          month: string
        }
        Update: {
          account_id?: string
          contract_id?: string
          entry_reason?: string
          first_counted_at?: string
          id?: string
          month?: string
        }
        Relationships: []
      }
      live_contract_usage_monthly: {
        Row: {
          account_id: string | null
          active_contracts: number
          amount_cents: number
          billable_contracts: number
          computed_at: string
          created_at: string
          currency: string
          id: string
          included_contracts: number
          last_synced_stripe_at: string | null
          period_month: string
          plan_type: string | null
          unit_price_cents: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          active_contracts?: number
          amount_cents?: number
          billable_contracts?: number
          computed_at?: string
          created_at?: string
          currency?: string
          id?: string
          included_contracts?: number
          last_synced_stripe_at?: string | null
          period_month: string
          plan_type?: string | null
          unit_price_cents?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string | null
          active_contracts?: number
          amount_cents?: number
          billable_contracts?: number
          computed_at?: string
          created_at?: string
          currency?: string
          id?: string
          included_contracts?: number
          last_synced_stripe_at?: string | null
          period_month?: string
          plan_type?: string | null
          unit_price_cents?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      live_contract_watchers: {
        Row: {
          account_id: string
          added_by: string | null
          contract_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          added_by?: string | null
          contract_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          account_id?: string
          added_by?: string | null
          contract_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_contract_watchers_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "live_contract_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      login_attempts: {
        Row: {
          attempt_time: string | null
          email: string
          id: string
          ip_address: string
          locked_until: string | null
          success: boolean | null
        }
        ComputedFields: never
        Insert: {
          attempt_time?: string | null
          email: string
          id?: string
          ip_address: string
          locked_until?: string | null
          success?: boolean | null
        }
        Update: {
          attempt_time?: string | null
          email?: string
          id?: string
          ip_address?: string
          locked_until?: string | null
          success?: boolean | null
        }
        Relationships: []
      }
      marketing_campaigns: {
        Row: {
          campaign_type: string
          clicks: number | null
          conversions: number | null
          created_at: string
          created_by: string | null
          description: string | null
          emails_sent: number | null
          ends_at: string | null
          id: string
          min_lead_score: number | null
          name: string
          opens: number | null
          pricing_tier: string | null
          started_at: string | null
          status: string
          target_company_size: string | null
          target_industry: string | null
          target_segment: string | null
          total_leads: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_type?: string
          clicks?: number | null
          conversions?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          emails_sent?: number | null
          ends_at?: string | null
          id?: string
          min_lead_score?: number | null
          name: string
          opens?: number | null
          pricing_tier?: string | null
          started_at?: string | null
          status?: string
          target_company_size?: string | null
          target_industry?: string | null
          target_segment?: string | null
          total_leads?: number | null
          updated_at?: string
        }
        Update: {
          campaign_type?: string
          clicks?: number | null
          conversions?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          emails_sent?: number | null
          ends_at?: string | null
          id?: string
          min_lead_score?: number | null
          name?: string
          opens?: number | null
          pricing_tier?: string | null
          started_at?: string | null
          status?: string
          target_company_size?: string | null
          target_industry?: string | null
          target_segment?: string | null
          total_leads?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      marketing_lead_activities: {
        Row: {
          activity_type: string
          broadcast_id: string | null
          campaign_id: string | null
          created_at: string
          id: string
          lead_id: string | null
          metadata: Json | null
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          broadcast_id?: string | null
          campaign_id?: string | null
          created_at?: string
          id?: string
          lead_id?: string | null
          metadata?: Json | null
        }
        Update: {
          activity_type?: string
          broadcast_id?: string | null
          campaign_id?: string | null
          created_at?: string
          id?: string
          lead_id?: string | null
          metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "marketing_lead_activities_broadcast_id_fkey"
            columns: ["broadcast_id"]
            isOneToOne: false
            referencedRelation: "email_broadcasts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketing_lead_activities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "marketing_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketing_lead_activities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "marketing_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_leads: {
        Row: {
          campaign_id: string | null
          company: string | null
          company_size: string | null
          created_at: string
          created_by: string | null
          email: string
          id: string
          industry: string | null
          last_engaged_at: string | null
          lead_score: number | null
          lifecycle_stage: string | null
          name: string | null
          notes: string | null
          segment: string | null
          source: string | null
          status: string
          tags: string[] | null
          unsubscribe_token: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          company?: string | null
          company_size?: string | null
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          industry?: string | null
          last_engaged_at?: string | null
          lead_score?: number | null
          lifecycle_stage?: string | null
          name?: string | null
          notes?: string | null
          segment?: string | null
          source?: string | null
          status?: string
          tags?: string[] | null
          unsubscribe_token?: string | null
          updated_at?: string
        }
        Update: {
          campaign_id?: string | null
          company?: string | null
          company_size?: string | null
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          industry?: string | null
          last_engaged_at?: string | null
          lead_score?: number | null
          lifecycle_stage?: string | null
          name?: string | null
          notes?: string | null
          segment?: string | null
          source?: string | null
          status?: string
          tags?: string[] | null
          unsubscribe_token?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      marketing_snippets: {
        Row: {
          created_at: string
          id: string
          industry: string
          problem_copy: string
          results_copy: string
          solution_copy: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          industry: string
          problem_copy: string
          results_copy: string
          solution_copy: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          industry?: string
          problem_copy?: string
          results_copy?: string
          solution_copy?: string
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          attachments: Json | null
          created_at: string
          debtor_id: string | null
          from_email: string
          html_body: string | null
          id: string
          invoice_id: string | null
          raw_body: string | null
          subject: string | null
          text_body: string | null
          to_email: string
          type: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          created_at?: string
          debtor_id?: string | null
          from_email: string
          html_body?: string | null
          id?: string
          invoice_id?: string | null
          raw_body?: string | null
          subject?: string | null
          text_body?: string | null
          to_email: string
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          attachments?: Json | null
          created_at?: string
          debtor_id?: string | null
          from_email?: string
          html_body?: string | null
          id?: string
          invoice_id?: string | null
          raw_body?: string | null
          subject?: string | null
          text_body?: string | null
          to_email?: string
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "messages_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      mfa_settings: {
        Row: {
          backup_codes_encrypted: string | null
          created_at: string | null
          id: string
          mfa_enabled: boolean | null
          mfa_method: string | null
          phone_number: string | null
          totp_secret_encrypted: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          backup_codes_encrypted?: string | null
          created_at?: string | null
          id?: string
          mfa_enabled?: boolean | null
          mfa_method?: string | null
          phone_number?: string | null
          totp_secret_encrypted?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          backup_codes_encrypted?: string | null
          created_at?: string | null
          id?: string
          mfa_enabled?: boolean | null
          mfa_method?: string | null
          phone_number?: string | null
          totp_secret_encrypted?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      nicolas_escalations: {
        Row: {
          confidence_score: number | null
          created_at: string
          email_sent: boolean | null
          escalation_reason: string | null
          id: string
          issue_category: string | null
          organization_id: string | null
          page_route: string | null
          question: string
          slack_sent: boolean | null
          transcript_excerpt: string | null
          urgency: string | null
          user_email: string | null
          user_id: string | null
          user_name: string | null
        }
        ComputedFields: never
        Insert: {
          confidence_score?: number | null
          created_at?: string
          email_sent?: boolean | null
          escalation_reason?: string | null
          id?: string
          issue_category?: string | null
          organization_id?: string | null
          page_route?: string | null
          question: string
          slack_sent?: boolean | null
          transcript_excerpt?: string | null
          urgency?: string | null
          user_email?: string | null
          user_id?: string | null
          user_name?: string | null
        }
        Update: {
          confidence_score?: number | null
          created_at?: string
          email_sent?: boolean | null
          escalation_reason?: string | null
          id?: string
          issue_category?: string | null
          organization_id?: string | null
          page_route?: string | null
          question?: string
          slack_sent?: boolean | null
          transcript_excerpt?: string | null
          urgency?: string | null
          user_email?: string | null
          user_id?: string | null
          user_name?: string | null
        }
        Relationships: []
      }
      nicolas_prompt_templates: {
        Row: {
          created_at: string
          id: string
          prompt: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prompt: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          prompt?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      oauth_states: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          provider: string
          state: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          provider: string
          state: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          provider?: string
          state?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "oauth_states_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oauth_states_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oauth_states_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      ocr_invoice_payments: {
        Row: {
          account_id: string
          amount: number
          created_at: string
          error: string | null
          event_count: number
          hosted_invoice_url: string | null
          id: string
          page_count: number
          paid_at: string | null
          status: string
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          created_at?: string
          error?: string | null
          event_count?: number
          hosted_invoice_url?: string | null
          id?: string
          page_count?: number
          paid_at?: string | null
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          user_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          created_at?: string
          error?: string | null
          event_count?: number
          hosted_invoice_url?: string | null
          id?: string
          page_count?: number
          paid_at?: string | null
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ocr_usage_events: {
        Row: {
          account_id: string | null
          contract_id: string | null
          created_at: string
          file_name: string | null
          id: string
          invoice_id: string | null
          ledger_id: string | null
          metadata: Json | null
          page_count: number
          payment_id: string | null
          scanned_file_id: string | null
          source: string
          stripe_meter_event_id: string | null
          stripe_reported: boolean
          total_cents: number
          unit_price_cents: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          contract_id?: string | null
          created_at?: string
          file_name?: string | null
          id?: string
          invoice_id?: string | null
          ledger_id?: string | null
          metadata?: Json | null
          page_count?: number
          payment_id?: string | null
          scanned_file_id?: string | null
          source?: string
          stripe_meter_event_id?: string | null
          stripe_reported?: boolean
          total_cents: number
          unit_price_cents?: number
          user_id: string
        }
        Update: {
          account_id?: string | null
          contract_id?: string | null
          created_at?: string
          file_name?: string | null
          id?: string
          invoice_id?: string | null
          ledger_id?: string | null
          metadata?: Json | null
          page_count?: number
          payment_id?: string | null
          scanned_file_id?: string | null
          source?: string
          stripe_meter_event_id?: string | null
          stripe_reported?: boolean
          total_cents?: number
          unit_price_cents?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ocr_usage_events_ledger_id_fkey"
            columns: ["ledger_id"]
            isOneToOne: false
            referencedRelation: "asc606_credit_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ocr_usage_events_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "ocr_invoice_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_progress: {
        Row: {
          ar_introduction_sent: boolean
          branding_completed: boolean
          business_profile_completed: boolean
          completed_at: string | null
          created_at: string
          current_step: number
          dismissed_at: string | null
          documents_uploaded: boolean
          id: string
          training_viewed: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ar_introduction_sent?: boolean
          branding_completed?: boolean
          business_profile_completed?: boolean
          completed_at?: string | null
          created_at?: string
          current_step?: number
          dismissed_at?: string | null
          documents_uploaded?: boolean
          id?: string
          training_viewed?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          ar_introduction_sent?: boolean
          branding_completed?: boolean
          business_profile_completed?: boolean
          completed_at?: string | null
          created_at?: string
          current_step?: number
          dismissed_at?: string | null
          documents_uploaded?: boolean
          id?: string
          training_viewed?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      organizations: {
        Row: {
          accent_color: string | null
          created_at: string
          id: string
          logo_url: string | null
          name: string
          owner_user_id: string
          primary_color: string | null
          slug: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          name: string
          owner_user_id: string
          primary_color?: string | null
          slug?: string | null
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          name?: string
          owner_user_id?: string
          primary_color?: string | null
          slug?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      outreach_batch_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          drafts_cancelled: number | null
          drafts_failed: number | null
          drafts_generated: number | null
          drafts_sent: number | null
          errors: Json | null
          id: string
          invoices_processed: number | null
          started_at: string
          status: string
          summary: string | null
          trigger_type: string
          user_id: string
          workflows_assigned: number | null
          workflows_upgraded: number | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          drafts_cancelled?: number | null
          drafts_failed?: number | null
          drafts_generated?: number | null
          drafts_sent?: number | null
          errors?: Json | null
          id?: string
          invoices_processed?: number | null
          started_at?: string
          status?: string
          summary?: string | null
          trigger_type?: string
          user_id: string
          workflows_assigned?: number | null
          workflows_upgraded?: number | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          drafts_cancelled?: number | null
          drafts_failed?: number | null
          drafts_generated?: number | null
          drafts_sent?: number | null
          errors?: Json | null
          id?: string
          invoices_processed?: number | null
          started_at?: string
          status?: string
          summary?: string | null
          trigger_type?: string
          user_id?: string
          workflows_assigned?: number | null
          workflows_upgraded?: number | null
        }
        Relationships: []
      }
      outreach_errors: {
        Row: {
          attempted_at: string
          created_at: string
          error_message: string
          error_type: string
          id: string
          invoice_id: string | null
          metadata: Json | null
          resolved_at: string | null
          retry_count: number | null
          step_number: number | null
          user_id: string
          workflow_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          created_at?: string
          error_message: string
          error_type: string
          id?: string
          invoice_id?: string | null
          metadata?: Json | null
          resolved_at?: string | null
          retry_count?: number | null
          step_number?: number | null
          user_id: string
          workflow_id?: string | null
        }
        Update: {
          attempted_at?: string
          created_at?: string
          error_message?: string
          error_type?: string
          id?: string
          invoice_id?: string | null
          metadata?: Json | null
          resolved_at?: string | null
          retry_count?: number | null
          step_number?: number | null
          user_id?: string
          workflow_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "outreach_errors_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outreach_errors_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "ai_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_log: {
        Row: {
          agent_name: string
          aging_bucket: string
          body: string
          bounce_type: string | null
          bounced_at: string | null
          cadence_day: number
          delivered_at: string | null
          error_message: string | null
          id: string
          invoice_id: string
          invoice_link: string | null
          opened_at: string | null
          recipient_email: string
          resend_id: string | null
          sent_at: string | null
          status: string | null
          step_number: number
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_name: string
          aging_bucket: string
          body: string
          bounce_type?: string | null
          bounced_at?: string | null
          cadence_day: number
          delivered_at?: string | null
          error_message?: string | null
          id?: string
          invoice_id: string
          invoice_link?: string | null
          opened_at?: string | null
          recipient_email: string
          resend_id?: string | null
          sent_at?: string | null
          status?: string | null
          step_number: number
          subject: string
          user_id: string
        }
        Update: {
          agent_name?: string
          aging_bucket?: string
          body?: string
          bounce_type?: string | null
          bounced_at?: string | null
          cadence_day?: number
          delivered_at?: string | null
          error_message?: string | null
          id?: string
          invoice_id?: string
          invoice_link?: string | null
          opened_at?: string | null
          recipient_email?: string
          resend_id?: string | null
          sent_at?: string | null
          status?: string | null
          step_number?: number
          subject?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outreach_log_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_logs: {
        Row: {
          channel: Database["public"]["Enums"]["channel_type"]
          created_at: string | null
          debtor_id: string
          delivery_metadata: Json | null
          id: string
          invoice_id: string
          message_body: string
          sent_at: string | null
          sent_from: string | null
          sent_to: string
          status: Database["public"]["Enums"]["outreach_log_status"] | null
          subject: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel: Database["public"]["Enums"]["channel_type"]
          created_at?: string | null
          debtor_id: string
          delivery_metadata?: Json | null
          id?: string
          invoice_id: string
          message_body: string
          sent_at?: string | null
          sent_from?: string | null
          sent_to: string
          status?: Database["public"]["Enums"]["outreach_log_status"] | null
          subject?: string | null
          user_id: string
        }
        Update: {
          channel?: Database["public"]["Enums"]["channel_type"]
          created_at?: string | null
          debtor_id?: string
          delivery_metadata?: Json | null
          id?: string
          invoice_id?: string
          message_body?: string
          sent_at?: string | null
          sent_from?: string | null
          sent_to?: string
          status?: Database["public"]["Enums"]["outreach_log_status"] | null
          subject?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outreach_logs_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "outreach_logs_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outreach_logs_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_templates: {
        Row: {
          agent_name: string
          aging_bucket: string
          body_template: string
          cadence_day: number
          created_at: string | null
          id: string
          is_active: boolean | null
          step_number: number
          subject_template: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_name: string
          aging_bucket: string
          body_template: string
          cadence_day: number
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          step_number: number
          subject_template: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          agent_name?: string
          aging_bucket?: string
          body_template?: string
          cadence_day?: number
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          step_number?: number
          subject_template?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outreach_templates_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outreach_templates_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outreach_templates_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_invoice_links: {
        Row: {
          amount_applied: number
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          id: string
          invoice_id: string
          is_demo: boolean
          match_confidence: number | null
          match_method: string
          payment_id: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          amount_applied: number
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          invoice_id: string
          is_demo?: boolean
          match_confidence?: number | null
          match_method: string
          payment_id: string
          status?: string | null
        }
        Update: {
          amount_applied?: number
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          invoice_id?: string
          is_demo?: boolean
          match_confidence?: number | null
          match_method?: string
          payment_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_invoice_links_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_invoice_links_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_plan_installments: {
        Row: {
          amount: number
          created_at: string
          due_date: string
          id: string
          installment_number: number
          notes: string | null
          paid_at: string | null
          payment_id: string | null
          payment_plan_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          due_date: string
          id?: string
          installment_number: number
          notes?: string | null
          paid_at?: string | null
          payment_id?: string | null
          payment_plan_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string
          id?: string
          installment_number?: number
          notes?: string | null
          paid_at?: string | null
          payment_id?: string | null
          payment_plan_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_plan_installments_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_plan_installments_payment_plan_id_fkey"
            columns: ["payment_plan_id"]
            isOneToOne: false
            referencedRelation: "payment_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_plans: {
        Row: {
          accepted_at: string | null
          admin_approved_at: string | null
          admin_approved_by: string | null
          cancelled_at: string | null
          completed_at: string | null
          created_at: string
          currency: string
          debtor_approved_at: string | null
          debtor_approved_by_email: string | null
          debtor_id: string
          frequency: string
          id: string
          installment_amount: number
          invoice_ids: Json | null
          notes: string | null
          number_of_installments: number
          organization_id: string | null
          plan_name: string | null
          proposed_at: string | null
          public_token: string | null
          requires_dual_approval: boolean | null
          start_date: string
          status: string
          total_amount: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          admin_approved_at?: string | null
          admin_approved_by?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          debtor_approved_at?: string | null
          debtor_approved_by_email?: string | null
          debtor_id: string
          frequency?: string
          id?: string
          installment_amount: number
          invoice_ids?: Json | null
          notes?: string | null
          number_of_installments?: number
          organization_id?: string | null
          plan_name?: string | null
          proposed_at?: string | null
          public_token?: string | null
          requires_dual_approval?: boolean | null
          start_date: string
          status?: string
          total_amount: number
          updated_at?: string
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          admin_approved_at?: string | null
          admin_approved_by?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          debtor_approved_at?: string | null
          debtor_approved_by_email?: string | null
          debtor_id?: string
          frequency?: string
          id?: string
          installment_amount?: number
          invoice_ids?: Json | null
          notes?: string | null
          number_of_installments?: number
          organization_id?: string | null
          plan_name?: string | null
          proposed_at?: string | null
          public_token?: string | null
          requires_dual_approval?: boolean | null
          start_date?: string
          status?: string
          total_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_plans_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "payment_plans_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_plans_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string | null
          data_center_upload_id: string | null
          debtor_id: string | null
          id: string
          invoice_id: string | null
          invoice_number_hint: string | null
          is_demo: boolean
          line_item_id: string | null
          notes: string | null
          organization_id: string | null
          payment_date: string
          reconciliation_status: string | null
          reference: string | null
          reference_id: string | null
          source_system: string | null
          upload_batch_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string | null
          data_center_upload_id?: string | null
          debtor_id?: string | null
          id?: string
          invoice_id?: string | null
          invoice_number_hint?: string | null
          is_demo?: boolean
          line_item_id?: string | null
          notes?: string | null
          organization_id?: string | null
          payment_date: string
          reconciliation_status?: string | null
          reference?: string | null
          reference_id?: string | null
          source_system?: string | null
          upload_batch_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string | null
          data_center_upload_id?: string | null
          debtor_id?: string | null
          id?: string
          invoice_id?: string | null
          invoice_number_hint?: string | null
          is_demo?: boolean
          line_item_id?: string | null
          notes?: string | null
          organization_id?: string | null
          payment_date?: string
          reconciliation_status?: string | null
          reference?: string | null
          reference_id?: string | null
          source_system?: string | null
          upload_batch_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_data_center_upload_id_fkey"
            columns: ["data_center_upload_id"]
            isOneToOne: false
            referencedRelation: "data_center_uploads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "payments_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_line_item_id_fkey"
            columns: ["line_item_id"]
            isOneToOne: false
            referencedRelation: "invoice_line_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_upload_batch_id_fkey"
            columns: ["upload_batch_id"]
            isOneToOne: false
            referencedRelation: "upload_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_sheet_imports: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          city: string | null
          company_name: string | null
          contact_name: string | null
          country: string | null
          created_at: string
          crm_account_id_external: string | null
          email: string | null
          external_customer_id: string | null
          id: string
          industry: string | null
          notes: string | null
          organization_id: string | null
          payment_terms_default: string | null
          phone: string | null
          postal_code: string | null
          raw_json: NonNullable<Json>
          reviewed_at: string | null
          sheet_row_number: number | null
          sheet_template_id: string | null
          source: string | null
          state: string | null
          status: string
          type: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          company_name?: string | null
          contact_name?: string | null
          country?: string | null
          created_at?: string
          crm_account_id_external?: string | null
          email?: string | null
          external_customer_id?: string | null
          id?: string
          industry?: string | null
          notes?: string | null
          organization_id?: string | null
          payment_terms_default?: string | null
          phone?: string | null
          postal_code?: string | null
          raw_json?: NonNullable<Json>
          reviewed_at?: string | null
          sheet_row_number?: number | null
          sheet_template_id?: string | null
          source?: string | null
          state?: string | null
          status?: string
          type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          company_name?: string | null
          contact_name?: string | null
          country?: string | null
          created_at?: string
          crm_account_id_external?: string | null
          email?: string | null
          external_customer_id?: string | null
          id?: string
          industry?: string | null
          notes?: string | null
          organization_id?: string | null
          payment_terms_default?: string | null
          phone?: string | null
          postal_code?: string | null
          raw_json?: NonNullable<Json>
          reviewed_at?: string | null
          sheet_row_number?: number | null
          sheet_template_id?: string | null
          source?: string | null
          state?: string | null
          status?: string
          type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pending_sheet_imports_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          created_at: string
          credit_allotment: number | null
          feature_flags: NonNullable<Json>
          id: string
          invoice_limit: number | null
          monthly_price: number | null
          name: string
          overage_amount: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credit_allotment?: number | null
          feature_flags?: NonNullable<Json>
          id?: string
          invoice_limit?: number | null
          monthly_price?: number | null
          name: string
          overage_amount?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          credit_allotment?: number | null
          feature_flags?: NonNullable<Json>
          id?: string
          invoice_limit?: number | null
          monthly_price?: number | null
          name?: string
          overage_amount?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      product_catalog: {
        Row: {
          account_id: string | null
          active: boolean
          billing_period: string | null
          created_at: string
          currency: string
          default_quantity: number
          description: string
          id: string
          image_url: string | null
          last_used_at: string | null
          lookup_key: string | null
          price_description: string | null
          pricing_model: string
          product_description: string | null
          source: string
          status_effective_date: string | null
          stripe_price_id: string | null
          stripe_product_id: string | null
          stripe_synced_at: string | null
          tax_behavior: string
          tax_category: string | null
          times_used: number
          unit_cost: number
          unit_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          active?: boolean
          billing_period?: string | null
          created_at?: string
          currency?: string
          default_quantity?: number
          description: string
          id?: string
          image_url?: string | null
          last_used_at?: string | null
          lookup_key?: string | null
          price_description?: string | null
          pricing_model?: string
          product_description?: string | null
          source?: string
          status_effective_date?: string | null
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          stripe_synced_at?: string | null
          tax_behavior?: string
          tax_category?: string | null
          times_used?: number
          unit_cost?: number
          unit_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string | null
          active?: boolean
          billing_period?: string | null
          created_at?: string
          currency?: string
          default_quantity?: number
          description?: string
          id?: string
          image_url?: string | null
          last_used_at?: string | null
          lookup_key?: string | null
          price_description?: string | null
          pricing_model?: string
          product_description?: string | null
          source?: string
          status_effective_date?: string | null
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          stripe_synced_at?: string | null
          tax_behavior?: string
          tax_category?: string | null
          times_used?: number
          unit_cost?: number
          unit_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_locked_at: string | null
          active_contract_count: number | null
          address_autocomplete_enabled: boolean | null
          address_autocomplete_provider: string | null
          admin_override: boolean | null
          admin_override_at: string | null
          admin_override_by: string | null
          admin_override_notes: string | null
          avatar_url: string | null
          billing_interval: string | null
          business_address: string | null
          business_address_line1: string | null
          business_address_line2: string | null
          business_city: string | null
          business_country: string | null
          business_name: string | null
          business_phone: string | null
          business_postal_code: string | null
          business_state: string | null
          cancel_at_period_end: boolean | null
          company_name: string | null
          created_at: string | null
          credit_allotment: number | null
          current_period_end: string | null
          daily_digest_email_enabled: boolean | null
          email: string | null
          email_verification_token_expires_at: string | null
          email_verified: boolean | null
          id: string
          included_contracts: number | null
          invoice_limit: number | null
          is_account_locked: boolean | null
          is_admin: boolean | null
          is_support_user: boolean
          is_suspended: boolean | null
          name: string | null
          overage_rate: number | null
          payment_failure_count: number | null
          payment_failure_notice_sent_at: string | null
          phone: string | null
          plan_id: string | null
          plan_type: Database["public"]["Enums"]["plan_type"] | null
          quickbooks_company_name: string | null
          quickbooks_connected_at: string | null
          quickbooks_last_sync_at: string | null
          quickbooks_realm_id: string | null
          quickbooks_sync_enabled: boolean | null
          receive_collection_alerts: boolean
          receive_daily_digest: boolean
          receive_product_updates: boolean
          smtp_settings: Json | null
          stripe_customer_id: string | null
          stripe_payment_link_url: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          suspended_at: string | null
          suspended_by: string | null
          suspended_reason: string | null
          trial_ends_at: string | null
          trial_used_at: string | null
          twilio_from_number: string | null
          updated_at: string | null
          welcome_email_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_locked_at?: string | null
          active_contract_count?: number | null
          address_autocomplete_enabled?: boolean | null
          address_autocomplete_provider?: string | null
          admin_override?: boolean | null
          admin_override_at?: string | null
          admin_override_by?: string | null
          admin_override_notes?: string | null
          avatar_url?: string | null
          billing_interval?: string | null
          business_address?: string | null
          business_address_line1?: string | null
          business_address_line2?: string | null
          business_city?: string | null
          business_country?: string | null
          business_name?: string | null
          business_phone?: string | null
          business_postal_code?: string | null
          business_state?: string | null
          cancel_at_period_end?: boolean | null
          company_name?: string | null
          created_at?: string | null
          credit_allotment?: number | null
          current_period_end?: string | null
          daily_digest_email_enabled?: boolean | null
          email?: string | null
          email_verification_token_expires_at?: string | null
          email_verified?: boolean | null
          id: string
          included_contracts?: number | null
          invoice_limit?: number | null
          is_account_locked?: boolean | null
          is_admin?: boolean | null
          is_support_user?: boolean
          is_suspended?: boolean | null
          name?: string | null
          overage_rate?: number | null
          payment_failure_count?: number | null
          payment_failure_notice_sent_at?: string | null
          phone?: string | null
          plan_id?: string | null
          plan_type?: Database["public"]["Enums"]["plan_type"] | null
          quickbooks_company_name?: string | null
          quickbooks_connected_at?: string | null
          quickbooks_last_sync_at?: string | null
          quickbooks_realm_id?: string | null
          quickbooks_sync_enabled?: boolean | null
          receive_collection_alerts?: boolean
          receive_daily_digest?: boolean
          receive_product_updates?: boolean
          smtp_settings?: Json | null
          stripe_customer_id?: string | null
          stripe_payment_link_url?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspended_reason?: string | null
          trial_ends_at?: string | null
          trial_used_at?: string | null
          twilio_from_number?: string | null
          updated_at?: string | null
          welcome_email_sent_at?: string | null
        }
        Update: {
          account_locked_at?: string | null
          active_contract_count?: number | null
          address_autocomplete_enabled?: boolean | null
          address_autocomplete_provider?: string | null
          admin_override?: boolean | null
          admin_override_at?: string | null
          admin_override_by?: string | null
          admin_override_notes?: string | null
          avatar_url?: string | null
          billing_interval?: string | null
          business_address?: string | null
          business_address_line1?: string | null
          business_address_line2?: string | null
          business_city?: string | null
          business_country?: string | null
          business_name?: string | null
          business_phone?: string | null
          business_postal_code?: string | null
          business_state?: string | null
          cancel_at_period_end?: boolean | null
          company_name?: string | null
          created_at?: string | null
          credit_allotment?: number | null
          current_period_end?: string | null
          daily_digest_email_enabled?: boolean | null
          email?: string | null
          email_verification_token_expires_at?: string | null
          email_verified?: boolean | null
          id?: string
          included_contracts?: number | null
          invoice_limit?: number | null
          is_account_locked?: boolean | null
          is_admin?: boolean | null
          is_support_user?: boolean
          is_suspended?: boolean | null
          name?: string | null
          overage_rate?: number | null
          payment_failure_count?: number | null
          payment_failure_notice_sent_at?: string | null
          phone?: string | null
          plan_id?: string | null
          plan_type?: Database["public"]["Enums"]["plan_type"] | null
          quickbooks_company_name?: string | null
          quickbooks_connected_at?: string | null
          quickbooks_last_sync_at?: string | null
          quickbooks_realm_id?: string | null
          quickbooks_sync_enabled?: boolean | null
          receive_collection_alerts?: boolean
          receive_daily_digest?: boolean
          receive_product_updates?: boolean
          smtp_settings?: Json | null
          stripe_customer_id?: string | null
          stripe_payment_link_url?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspended_reason?: string | null
          trial_ends_at?: string | null
          trial_used_at?: string | null
          twilio_from_number?: string | null
          updated_at?: string | null
          welcome_email_sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      program_items: {
        Row: {
          accountable: string | null
          consulted: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          informed: string | null
          item_type: string
          owner: string | null
          program_id: string
          rationale: string | null
          responsible: string | null
          severity: string | null
          source: string
          status: string
          title: string
          updated_at: string
          workstream_id: string | null
        }
        ComputedFields: never
        Insert: {
          accountable?: string | null
          consulted?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          informed?: string | null
          item_type: string
          owner?: string | null
          program_id: string
          rationale?: string | null
          responsible?: string | null
          severity?: string | null
          source?: string
          status?: string
          title: string
          updated_at?: string
          workstream_id?: string | null
        }
        Update: {
          accountable?: string | null
          consulted?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          informed?: string | null
          item_type?: string
          owner?: string | null
          program_id?: string
          rationale?: string | null
          responsible?: string | null
          severity?: string | null
          source?: string
          status?: string
          title?: string
          updated_at?: string
          workstream_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "program_items_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "program_items_workstream_id_fkey"
            columns: ["workstream_id"]
            isOneToOne: false
            referencedRelation: "program_workstreams"
            referencedColumns: ["id"]
          },
        ]
      }
      program_workstreams: {
        Row: {
          created_at: string
          id: string
          lead: string | null
          name: string
          program_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lead?: string | null
          name: string
          program_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          lead?: string | null
          name?: string
          program_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_workstreams_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      programs: {
        Row: {
          account_id: string
          ai_summary: string | null
          ai_summary_at: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          ai_summary?: string | null
          ai_summary_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name: string
          status?: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          ai_summary?: string | null
          ai_summary_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      quickbooks_payments: {
        Row: {
          amount_applied: number
          created_at: string
          currency: string
          debtor_id: string | null
          id: string
          invoice_id: string | null
          payment_date: string | null
          payment_method: string | null
          quickbooks_invoice_id: string | null
          quickbooks_payment_id: string
          raw: Json | null
          reference_number: string | null
          source: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_applied: number
          created_at?: string
          currency?: string
          debtor_id?: string | null
          id?: string
          invoice_id?: string | null
          payment_date?: string | null
          payment_method?: string | null
          quickbooks_invoice_id?: string | null
          quickbooks_payment_id: string
          raw?: Json | null
          reference_number?: string | null
          source?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_applied?: number
          created_at?: string
          currency?: string
          debtor_id?: string | null
          id?: string
          invoice_id?: string | null
          payment_date?: string | null
          payment_method?: string | null
          quickbooks_invoice_id?: string | null
          quickbooks_payment_id?: string
          raw?: Json | null
          reference_number?: string | null
          source?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quickbooks_payments_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "quickbooks_payments_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quickbooks_payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      quickbooks_sync_log: {
        Row: {
          completed_at: string | null
          contacts_synced: number | null
          created_at: string | null
          customers_synced: number | null
          dismissed_errors: Json | null
          errors: Json | null
          id: string
          invoices_skipped: number | null
          invoices_synced: number | null
          invoices_terminal: number | null
          needs_attention_count: number | null
          needs_attention_details: Json | null
          payments_synced: number | null
          records_failed: number | null
          records_synced: number | null
          skipped_count: number | null
          skipped_details: Json | null
          started_at: string | null
          status: string | null
          sync_type: string
          synced_count: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          contacts_synced?: number | null
          created_at?: string | null
          customers_synced?: number | null
          dismissed_errors?: Json | null
          errors?: Json | null
          id?: string
          invoices_skipped?: number | null
          invoices_synced?: number | null
          invoices_terminal?: number | null
          needs_attention_count?: number | null
          needs_attention_details?: Json | null
          payments_synced?: number | null
          records_failed?: number | null
          records_synced?: number | null
          skipped_count?: number | null
          skipped_details?: Json | null
          started_at?: string | null
          status?: string | null
          sync_type: string
          synced_count?: number | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          contacts_synced?: number | null
          created_at?: string | null
          customers_synced?: number | null
          dismissed_errors?: Json | null
          errors?: Json | null
          id?: string
          invoices_skipped?: number | null
          invoices_synced?: number | null
          invoices_terminal?: number | null
          needs_attention_count?: number | null
          needs_attention_details?: Json | null
          payments_synced?: number | null
          records_failed?: number | null
          records_synced?: number | null
          skipped_count?: number | null
          skipped_details?: Json | null
          started_at?: string | null
          status?: string | null
          sync_type?: string
          synced_count?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quickbooks_sync_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quickbooks_sync_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quickbooks_sync_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          action_type: string
          blocked_until: string | null
          created_at: string | null
          id: string
          identifier: string
          request_count: number | null
          updated_at: string | null
          window_start: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          blocked_until?: string | null
          created_at?: string | null
          id?: string
          identifier: string
          request_count?: number | null
          updated_at?: string | null
          window_start?: string | null
        }
        Update: {
          action_type?: string
          blocked_until?: string | null
          created_at?: string | null
          id?: string
          identifier?: string
          request_count?: number | null
          updated_at?: string | null
          window_start?: string | null
        }
        Relationships: []
      }
      rca_records: {
        Row: {
          account_owner: string | null
          arr: number | null
          contract_end_date: string | null
          contract_name: string | null
          contract_start_date: string | null
          contract_status: string | null
          created_at: string
          csm_email: string | null
          csm_name: string | null
          debtor_id: string
          external_rca_id: string | null
          health_score: string | null
          id: string
          mrr: number | null
          raw_json: Json | null
          renewal_date: string | null
          risk_category: string | null
          source_system: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_owner?: string | null
          arr?: number | null
          contract_end_date?: string | null
          contract_name?: string | null
          contract_start_date?: string | null
          contract_status?: string | null
          created_at?: string
          csm_email?: string | null
          csm_name?: string | null
          debtor_id: string
          external_rca_id?: string | null
          health_score?: string | null
          id?: string
          mrr?: number | null
          raw_json?: Json | null
          renewal_date?: string | null
          risk_category?: string | null
          source_system?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_owner?: string | null
          arr?: number | null
          contract_end_date?: string | null
          contract_name?: string | null
          contract_start_date?: string | null
          contract_status?: string | null
          created_at?: string
          csm_email?: string | null
          csm_name?: string | null
          debtor_id?: string
          external_rca_id?: string | null
          health_score?: string | null
          id?: string
          mrr?: number | null
          raw_json?: Json | null
          renewal_date?: string | null
          risk_category?: string | null
          source_system?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rca_records_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "rca_records_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_credits: {
        Row: {
          created_at: string
          credits_amount: number
          credits_used: number
          expires_at: string
          id: string
          plan_at_referral: string | null
          referral_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits_amount: number
          credits_used?: number
          expires_at: string
          id?: string
          plan_at_referral?: string | null
          referral_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credits_amount?: number
          credits_used?: number
          expires_at?: string
          id?: string
          plan_at_referral?: string | null
          referral_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_credits_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          channel: string | null
          completed_at: string | null
          created_at: string
          id: string
          referral_code: string
          referred_email: string | null
          referred_user_id: string | null
          referrer_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          referral_code: string
          referred_email?: string | null
          referred_user_id?: string | null
          referrer_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          channel?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          referral_code?: string
          referred_email?: string | null
          referred_user_id?: string | null
          referrer_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      revenue_library_items: {
        Row: {
          account_id: string
          billing_frequency: string | null
          created_at: string
          currency: string
          default_term_months: number | null
          description: string | null
          gl_account_code: string | null
          id: string
          is_active: boolean
          metadata: Json | null
          name: string
          performance_obligation: string | null
          recognition_method: string
          revenue_type: string
          sku: string | null
          standalone_selling_price: number | null
          tax_category: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          billing_frequency?: string | null
          created_at?: string
          currency?: string
          default_term_months?: number | null
          description?: string | null
          gl_account_code?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name: string
          performance_obligation?: string | null
          recognition_method?: string
          revenue_type?: string
          sku?: string | null
          standalone_selling_price?: number | null
          tax_category?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string
          billing_frequency?: string | null
          created_at?: string
          currency?: string
          default_term_months?: number | null
          description?: string | null
          gl_account_code?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name?: string
          performance_obligation?: string | null
          recognition_method?: string
          revenue_type?: string
          sku?: string | null
          standalone_selling_price?: number | null
          tax_category?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_views: {
        Row: {
          created_at: string
          id: string
          is_default: boolean | null
          name: string
          page_path: string
          updated_at: string
          user_id: string
          view_config: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean | null
          name: string
          page_path: string
          updated_at?: string
          user_id: string
          view_config?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean | null
          name?: string
          page_path?: string
          updated_at?: string
          user_id?: string
          view_config?: NonNullable<Json>
        }
        Relationships: []
      }
      scheduled_deletions: {
        Row: {
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          completed_at: string | null
          created_at: string
          deletion_scheduled_at: string
          id: string
          legal_notice_text: string | null
          notice_sent_at: string
          reason: string | null
          scheduled_by: string
          status: string
          updated_at: string
          user_email: string
          user_id: string
          user_name: string | null
        }
        ComputedFields: never
        Insert: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          completed_at?: string | null
          created_at?: string
          deletion_scheduled_at?: string
          id?: string
          legal_notice_text?: string | null
          notice_sent_at?: string
          reason?: string | null
          scheduled_by: string
          status?: string
          updated_at?: string
          user_email: string
          user_id: string
          user_name?: string | null
        }
        Update: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          completed_at?: string | null
          created_at?: string
          deletion_scheduled_at?: string
          id?: string
          legal_notice_text?: string | null
          notice_sent_at?: string
          reason?: string | null
          scheduled_by?: string
          status?: string
          updated_at?: string
          user_email?: string
          user_id?: string
          user_name?: string | null
        }
        Relationships: []
      }
      score_change_logs: {
        Row: {
          change_reason: string
          change_type: string
          created_at: string | null
          debtor_id: string
          id: string
          new_health_score: number | null
          new_health_tier: string | null
          new_risk_score: number | null
          old_health_score: number | null
          old_health_tier: string | null
          old_risk_score: number | null
          score_components: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          change_reason: string
          change_type: string
          created_at?: string | null
          debtor_id: string
          id?: string
          new_health_score?: number | null
          new_health_tier?: string | null
          new_risk_score?: number | null
          old_health_score?: number | null
          old_health_tier?: string | null
          old_risk_score?: number | null
          score_components?: Json | null
          user_id: string
        }
        Update: {
          change_reason?: string
          change_type?: string
          created_at?: string | null
          debtor_id?: string
          id?: string
          new_health_score?: number | null
          new_health_tier?: string | null
          new_risk_score?: number | null
          old_health_score?: number | null
          old_health_tier?: string | null
          old_risk_score?: number | null
          score_components?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "score_change_logs_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "score_change_logs_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      security_events: {
        Row: {
          created_at: string
          email: string | null
          event_type: string
          failure_reason: string | null
          id: string
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          event_type: string
          failure_reason?: string | null
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          event_type?: string
          failure_reason?: string | null
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      sent_template_messages: {
        Row: {
          channel: string
          created_at: string
          debtor_id: string
          delivery_status: string | null
          id: string
          invoice_id: string
          personalized_body: string
          sent_at: string
          subject: string | null
          template_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          debtor_id: string
          delivery_status?: string | null
          id?: string
          invoice_id: string
          personalized_body: string
          sent_at?: string
          subject?: string | null
          template_id: string
          user_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          debtor_id?: string
          delivery_status?: string | null
          id?: string
          invoice_id?: string
          personalized_body?: string
          sent_at?: string
          subject?: string | null
          template_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sent_template_messages_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "sent_template_messages_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sent_template_messages_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sent_template_messages_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "draft_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      sentiment_score_config: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          health_score_value: number
          id: string
          risk_score_value: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          description?: string | null
          health_score_value?: number
          id?: string
          risk_score_value?: number
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          health_score_value?: number
          id?: string
          risk_score_value?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      smart_response_settings: {
        Row: {
          already_paid_action: string | null
          ar_portal_url: string | null
          callback_request_action: string | null
          company_address: string | null
          company_phone: string | null
          created_at: string | null
          dispute_action: string | null
          enabled: boolean | null
          general_inquiry_action: string | null
          id: string
          invoice_request_action: string | null
          organization_id: string | null
          payment_plan_request_action: string | null
          payment_question_action: string | null
          promise_to_pay_action: string | null
          response_tone: string | null
          signature_text: string | null
          updated_at: string | null
          user_id: string
          w9_document_url: string | null
          w9_request_action: string | null
        }
        ComputedFields: never
        Insert: {
          already_paid_action?: string | null
          ar_portal_url?: string | null
          callback_request_action?: string | null
          company_address?: string | null
          company_phone?: string | null
          created_at?: string | null
          dispute_action?: string | null
          enabled?: boolean | null
          general_inquiry_action?: string | null
          id?: string
          invoice_request_action?: string | null
          organization_id?: string | null
          payment_plan_request_action?: string | null
          payment_question_action?: string | null
          promise_to_pay_action?: string | null
          response_tone?: string | null
          signature_text?: string | null
          updated_at?: string | null
          user_id: string
          w9_document_url?: string | null
          w9_request_action?: string | null
        }
        Update: {
          already_paid_action?: string | null
          ar_portal_url?: string | null
          callback_request_action?: string | null
          company_address?: string | null
          company_phone?: string | null
          created_at?: string | null
          dispute_action?: string | null
          enabled?: boolean | null
          general_inquiry_action?: string | null
          id?: string
          invoice_request_action?: string | null
          organization_id?: string | null
          payment_plan_request_action?: string | null
          payment_question_action?: string | null
          promise_to_pay_action?: string | null
          response_tone?: string | null
          signature_text?: string | null
          updated_at?: string | null
          user_id?: string
          w9_document_url?: string | null
          w9_request_action?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "smart_response_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_integrations: {
        Row: {
          auto_sync_enabled: boolean | null
          created_at: string
          id: string
          invoices_synced_count: number | null
          is_connected: boolean
          last_sync_at: string | null
          last_sync_error: string | null
          organization_id: string | null
          stripe_account_id: string | null
          stripe_secret_key_encrypted: string | null
          sync_frequency: string | null
          sync_status: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_sync_enabled?: boolean | null
          created_at?: string
          id?: string
          invoices_synced_count?: number | null
          is_connected?: boolean
          last_sync_at?: string | null
          last_sync_error?: string | null
          organization_id?: string | null
          stripe_account_id?: string | null
          stripe_secret_key_encrypted?: string | null
          sync_frequency?: string | null
          sync_status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_sync_enabled?: boolean | null
          created_at?: string
          id?: string
          invoices_synced_count?: number | null
          is_connected?: boolean
          last_sync_at?: string | null
          last_sync_error?: string | null
          organization_id?: string | null
          stripe_account_id?: string | null
          stripe_secret_key_encrypted?: string | null
          sync_frequency?: string | null
          sync_status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stripe_integrations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_reconciliation_dismissals: {
        Row: {
          account_id: string
          created_at: string
          discrepancy_key: string
          discrepancy_type: string
          id: string
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          discrepancy_key: string
          discrepancy_type: string
          id?: string
          note?: string | null
          user_id: string
        }
        Update: {
          account_id?: string
          created_at?: string
          discrepancy_key?: string
          discrepancy_type?: string
          id?: string
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      stripe_sync_log: {
        Row: {
          completed_at: string | null
          created_at: string | null
          customers_synced: number | null
          errors: Json | null
          id: string
          invoices_skipped: number | null
          invoices_synced: number | null
          invoices_terminal: number | null
          needs_attention_count: number | null
          needs_attention_details: Json | null
          new_invoices_created: number | null
          new_transactions_created: number | null
          paid_without_payment: number | null
          payments_synced: number | null
          records_failed: number | null
          records_synced: number | null
          skipped_count: number | null
          skipped_details: Json | null
          started_at: string | null
          status: string | null
          sync_type: string
          synced_count: number | null
          updated_invoices_count: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          customers_synced?: number | null
          errors?: Json | null
          id?: string
          invoices_skipped?: number | null
          invoices_synced?: number | null
          invoices_terminal?: number | null
          needs_attention_count?: number | null
          needs_attention_details?: Json | null
          new_invoices_created?: number | null
          new_transactions_created?: number | null
          paid_without_payment?: number | null
          payments_synced?: number | null
          records_failed?: number | null
          records_synced?: number | null
          skipped_count?: number | null
          skipped_details?: Json | null
          started_at?: string | null
          status?: string | null
          sync_type: string
          synced_count?: number | null
          updated_invoices_count?: number | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          customers_synced?: number | null
          errors?: Json | null
          id?: string
          invoices_skipped?: number | null
          invoices_synced?: number | null
          invoices_terminal?: number | null
          needs_attention_count?: number | null
          needs_attention_details?: Json | null
          new_invoices_created?: number | null
          new_transactions_created?: number | null
          paid_without_payment?: number | null
          payments_synced?: number | null
          records_failed?: number | null
          records_synced?: number | null
          skipped_count?: number | null
          skipped_details?: Json | null
          started_at?: string | null
          status?: string | null
          sync_type?: string
          synced_count?: number | null
          updated_invoices_count?: number | null
          user_id?: string
        }
        Relationships: []
      }
      stripe_test_integrations: {
        Row: {
          connected_at: string | null
          created_at: string
          id: string
          is_connected: boolean
          last_sync_at: string | null
          publishable_key: string | null
          stripe_account_id: string | null
          stripe_secret_key_encrypted: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connected_at?: string | null
          created_at?: string
          id?: string
          is_connected?: boolean
          last_sync_at?: string | null
          publishable_key?: string | null
          stripe_account_id?: string | null
          stripe_secret_key_encrypted?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          connected_at?: string | null
          created_at?: string
          id?: string
          is_connected?: boolean
          last_sync_at?: string | null
          publishable_key?: string | null
          stripe_account_id?: string | null
          stripe_secret_key_encrypted?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      support_access_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          grant_id: string
          id: string
          notes: string | null
          support_user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          grant_id: string
          id?: string
          notes?: string | null
          support_user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          grant_id?: string
          id?: string
          notes?: string | null
          support_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_access_assignments_grant_id_fkey"
            columns: ["grant_id"]
            isOneToOne: false
            referencedRelation: "support_access_grants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_access_assignments_support_user_id_fkey"
            columns: ["support_user_id"]
            isOneToOne: false
            referencedRelation: "support_users"
            referencedColumns: ["id"]
          },
        ]
      }
      support_access_grants: {
        Row: {
          account_id: string
          created_at: string
          expires_at: string
          granted_by: string
          id: string
          reason: string | null
          revoked_at: string | null
          revoked_by: string | null
          scope: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          expires_at: string
          granted_by: string
          id?: string
          reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          scope?: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          created_at?: string
          expires_at?: string
          granted_by?: string
          id?: string
          reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          scope?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_access_log: {
        Row: {
          account_id: string
          action: string
          created_at: string
          details: Json | null
          grant_id: string | null
          id: string
          route: string | null
          support_user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          action: string
          created_at?: string
          details?: Json | null
          grant_id?: string | null
          id?: string
          route?: string | null
          support_user_id: string
        }
        Update: {
          account_id?: string
          action?: string
          created_at?: string
          details?: Json | null
          grant_id?: string | null
          id?: string
          route?: string | null
          support_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_access_log_grant_id_fkey"
            columns: ["grant_id"]
            isOneToOne: false
            referencedRelation: "support_access_grants"
            referencedColumns: ["id"]
          },
        ]
      }
      support_login_codes: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          email: string
          expires_at: string
          id: string
          ip_address: string | null
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          ip_address?: string | null
          used_at?: string | null
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          ip_address?: string | null
          used_at?: string | null
        }
        Relationships: []
      }
      support_users: {
        Row: {
          auth_user_id: string | null
          created_at: string
          created_by: string | null
          email: string
          id: string
          is_active: boolean
          last_login_at: string | null
          name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          name?: string | null
          updated_at?: string
        }
        Update: {
          auth_user_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      suspicious_activity_log: {
        Row: {
          action_type: string
          created_at: string | null
          details: Json | null
          id: string
          ip_address: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          severity: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      system_config: {
        Row: {
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      task_responses: {
        Row: {
          body: string
          created_at: string | null
          delivery_status: string | null
          id: string
          organization_id: string | null
          original_ai_body: string | null
          resend_email_id: string | null
          sent_at: string | null
          sent_to: string
          subject: string
          task_id: string
          user_id: string
          was_edited: boolean | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string | null
          delivery_status?: string | null
          id?: string
          organization_id?: string | null
          original_ai_body?: string | null
          resend_email_id?: string | null
          sent_at?: string | null
          sent_to: string
          subject: string
          task_id: string
          user_id: string
          was_edited?: boolean | null
        }
        Update: {
          body?: string
          created_at?: string | null
          delivery_status?: string | null
          id?: string
          organization_id?: string | null
          original_ai_body?: string | null
          resend_email_id?: string | null
          sent_at?: string | null
          sent_to?: string
          subject?: string
          task_id?: string
          user_id?: string
          was_edited?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "task_responses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_responses_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "collection_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          created_at: string | null
          email: string
          id: string
          is_active: boolean | null
          name: string
          title: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          is_active?: boolean | null
          name: string
          title?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          is_active?: boolean | null
          name?: string
          title?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      upload_batches: {
        Row: {
          column_mapping: Json | null
          created_at: string
          error_count: number | null
          error_message: string | null
          file_name: string
          id: string
          processed_at: string | null
          processed_count: number | null
          processed_status: string
          row_count: number | null
          upload_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          column_mapping?: Json | null
          created_at?: string
          error_count?: number | null
          error_message?: string | null
          file_name: string
          id?: string
          processed_at?: string | null
          processed_count?: number | null
          processed_status?: string
          row_count?: number | null
          upload_type: string
          user_id: string
        }
        Update: {
          column_mapping?: Json | null
          created_at?: string
          error_count?: number | null
          error_message?: string | null
          file_name?: string
          id?: string
          processed_at?: string | null
          processed_count?: number | null
          processed_status?: string
          row_count?: number | null
          upload_type?: string
          user_id?: string
        }
        Relationships: []
      }
      upload_staging: {
        Row: {
          action: string | null
          created_at: string
          duplicate_of_id: string | null
          id: string
          mapped_data: Json | null
          raw_data: NonNullable<Json>
          row_index: number
          upload_batch_id: string
          validation_errors: Json | null
          validation_status: string | null
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          created_at?: string
          duplicate_of_id?: string | null
          id?: string
          mapped_data?: Json | null
          raw_data: NonNullable<Json>
          row_index: number
          upload_batch_id: string
          validation_errors?: Json | null
          validation_status?: string | null
        }
        Update: {
          action?: string | null
          created_at?: string
          duplicate_of_id?: string | null
          id?: string
          mapped_data?: Json | null
          raw_data?: NonNullable<Json>
          row_index?: number
          upload_batch_id?: string
          validation_errors?: Json | null
          validation_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "upload_staging_upload_batch_id_fkey"
            columns: ["upload_batch_id"]
            isOneToOne: false
            referencedRelation: "upload_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      user_alerts: {
        Row: {
          action_label: string | null
          action_url: string | null
          alert_type: string
          created_at: string | null
          debtor_id: string | null
          dismissed_at: string | null
          id: string
          invoice_id: string | null
          is_demo: boolean
          is_dismissed: boolean | null
          is_read: boolean | null
          message: string
          metadata: Json | null
          organization_id: string | null
          severity: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_label?: string | null
          action_url?: string | null
          alert_type: string
          created_at?: string | null
          debtor_id?: string | null
          dismissed_at?: string | null
          id?: string
          invoice_id?: string | null
          is_demo?: boolean
          is_dismissed?: boolean | null
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          organization_id?: string | null
          severity?: string
          title: string
          user_id: string
        }
        Update: {
          action_label?: string | null
          action_url?: string | null
          alert_type?: string
          created_at?: string | null
          debtor_id?: string | null
          dismissed_at?: string | null
          id?: string
          invoice_id?: string | null
          is_demo?: boolean
          is_dismissed?: boolean | null
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          organization_id?: string | null
          severity?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_alerts_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtor_contact_emails"
            referencedColumns: ["debtor_id"]
          },
          {
            foreignKeyName: "user_alerts_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_alerts_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_alerts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_feature_overrides: {
        Row: {
          created_at: string
          feature_key: string
          id: string
          updated_at: string
          updated_by_admin_id: string | null
          user_id: string
          value: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feature_key: string
          id?: string
          updated_at?: string
          updated_by_admin_id?: string | null
          user_id: string
          value: boolean
        }
        Update: {
          created_at?: string
          feature_key?: string
          id?: string
          updated_at?: string
          updated_by_admin_id?: string | null
          user_id?: string
          value?: boolean
        }
        Relationships: []
      }
      user_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string
          read_at: string | null
          sender_id: string | null
          sender_name: string | null
          source_id: string | null
          source_type: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message: string
          read_at?: string | null
          sender_id?: string | null
          sender_name?: string | null
          source_id?: string | null
          source_type?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          read_at?: string | null
          sender_id?: string | null
          sender_name?: string | null
          source_id?: string | null
          source_type?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      user_secrets: {
        Row: {
          address_autocomplete_api_key: string | null
          created_at: string
          email_verification_token: string | null
          quickbooks_access_token: string | null
          quickbooks_refresh_token: string | null
          quickbooks_token_expires_at: string | null
          sendgrid_api_key: string | null
          twilio_account_sid: string | null
          twilio_auth_token: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address_autocomplete_api_key?: string | null
          created_at?: string
          email_verification_token?: string | null
          quickbooks_access_token?: string | null
          quickbooks_refresh_token?: string | null
          quickbooks_token_expires_at?: string | null
          sendgrid_api_key?: string | null
          twilio_account_sid?: string | null
          twilio_auth_token?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address_autocomplete_api_key?: string | null
          created_at?: string
          email_verification_token?: string | null
          quickbooks_access_token?: string | null
          quickbooks_refresh_token?: string | null
          quickbooks_token_expires_at?: string | null
          sendgrid_api_key?: string | null
          twilio_account_sid?: string | null
          twilio_auth_token?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_secrets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_secrets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_secrets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      user_sessions: {
        Row: {
          browser: string | null
          created_at: string | null
          device_name: string | null
          device_type: string | null
          expires_at: string | null
          id: string
          ip_address: string | null
          is_current: boolean | null
          last_active_at: string | null
          os: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          created_at?: string | null
          device_name?: string | null
          device_type?: string | null
          expires_at?: string | null
          id?: string
          ip_address?: string | null
          is_current?: boolean | null
          last_active_at?: string | null
          os?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          browser?: string | null
          created_at?: string | null
          device_name?: string | null
          device_type?: string | null
          expires_at?: string | null
          id?: string
          ip_address?: string | null
          is_current?: boolean | null
          last_active_at?: string | null
          os?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      waitlist_signups: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      crm_connections_safe: {
        Row: {
          connected_at: string | null
          created_at: string | null
          crm_type: string | null
          id: string | null
          instance_url: string | null
          last_sync_at: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          connected_at?: string | null
          created_at?: string | null
          crm_type?: string | null
          id?: string | null
          instance_url?: string | null
          last_sync_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          connected_at?: string | null
          created_at?: string | null
          crm_type?: string | null
          id?: string | null
          instance_url?: string | null
          last_sync_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      debtor_contact_emails: {
        Row: {
          debtor_id: string | null
          email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      drive_connections_safe: {
        Row: {
          created_at: string | null
          folder_id: string | null
          folder_name: string | null
          has_refresh_token: boolean | null
          id: string | null
          is_active: boolean | null
          last_sync_at: string | null
          organization_id: string | null
          provider: string | null
          sync_frequency: string | null
          token_expires_at: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          folder_id?: string | null
          folder_name?: string | null
          has_refresh_token?: never
          id?: string | null
          is_active?: boolean | null
          last_sync_at?: string | null
          organization_id?: string | null
          provider?: string | null
          sync_frequency?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          folder_id?: string | null
          folder_name?: string | null
          has_refresh_token?: never
          id?: string | null
          is_active?: boolean | null
          last_sync_at?: string | null
          organization_id?: string | null
          provider?: string | null
          sync_frequency?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drive_connections_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      email_accounts_safe: {
        Row: {
          auth_method: string | null
          connection_status: string | null
          created_at: string | null
          display_name: string | null
          dkim_status: string | null
          email_address: string | null
          email_type: string | null
          error_message: string | null
          id: string | null
          imap_host: string | null
          imap_port: number | null
          imap_use_tls: boolean | null
          imap_username: string | null
          is_active: boolean | null
          is_primary: boolean | null
          is_verified: boolean | null
          last_successful_send: string | null
          last_sync_at: string | null
          last_verified_at: string | null
          provider: string | null
          smtp_host: string | null
          smtp_port: number | null
          smtp_use_tls: boolean | null
          smtp_username: string | null
          spf_status: string | null
          token_expires_at: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          auth_method?: string | null
          connection_status?: string | null
          created_at?: string | null
          display_name?: string | null
          dkim_status?: string | null
          email_address?: string | null
          email_type?: string | null
          error_message?: string | null
          id?: string | null
          imap_host?: string | null
          imap_port?: number | null
          imap_use_tls?: boolean | null
          imap_username?: string | null
          is_active?: boolean | null
          is_primary?: boolean | null
          is_verified?: boolean | null
          last_successful_send?: string | null
          last_sync_at?: string | null
          last_verified_at?: string | null
          provider?: string | null
          smtp_host?: string | null
          smtp_port?: number | null
          smtp_use_tls?: boolean | null
          smtp_username?: string | null
          spf_status?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          auth_method?: string | null
          connection_status?: string | null
          created_at?: string | null
          display_name?: string | null
          dkim_status?: string | null
          email_address?: string | null
          email_type?: string | null
          error_message?: string | null
          id?: string | null
          imap_host?: string | null
          imap_port?: number | null
          imap_use_tls?: boolean | null
          imap_username?: string | null
          is_active?: boolean | null
          is_primary?: boolean | null
          is_verified?: boolean | null
          last_successful_send?: string | null
          last_sync_at?: string | null
          last_verified_at?: string | null
          provider?: string | null
          smtp_host?: string | null
          smtp_port?: number | null
          smtp_use_tls?: boolean | null
          smtp_username?: string | null
          spf_status?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      email_sending_profiles_safe: {
        Row: {
          bounce_rate: number | null
          created_at: string | null
          dkim_record: string | null
          dkim_validated: boolean | null
          dmarc_record: string | null
          dmarc_validated: boolean | null
          domain: string | null
          domain_reputation: string | null
          id: string | null
          is_active: boolean | null
          last_verified_at: string | null
          return_path_record: string | null
          sender_email: string | null
          sender_name: string | null
          spam_complaint_rate: number | null
          spf_record: string | null
          spf_validated: boolean | null
          updated_at: string | null
          use_recouply_domain: boolean | null
          user_id: string | null
          verification_status: string | null
        }
        ComputedFields: never
        Insert: {
          bounce_rate?: number | null
          created_at?: string | null
          dkim_record?: string | null
          dkim_validated?: boolean | null
          dmarc_record?: string | null
          dmarc_validated?: boolean | null
          domain?: string | null
          domain_reputation?: string | null
          id?: string | null
          is_active?: boolean | null
          last_verified_at?: string | null
          return_path_record?: string | null
          sender_email?: string | null
          sender_name?: string | null
          spam_complaint_rate?: number | null
          spf_record?: string | null
          spf_validated?: boolean | null
          updated_at?: string | null
          use_recouply_domain?: boolean | null
          user_id?: string | null
          verification_status?: string | null
        }
        Update: {
          bounce_rate?: number | null
          created_at?: string | null
          dkim_record?: string | null
          dkim_validated?: boolean | null
          dmarc_record?: string | null
          dmarc_validated?: boolean | null
          domain?: string | null
          domain_reputation?: string | null
          id?: string | null
          is_active?: boolean | null
          last_verified_at?: string | null
          return_path_record?: string | null
          sender_email?: string | null
          sender_name?: string | null
          spam_complaint_rate?: number | null
          spf_record?: string | null
          spf_validated?: boolean | null
          updated_at?: string | null
          use_recouply_domain?: boolean | null
          user_id?: string | null
          verification_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_sending_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sending_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_admin_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sending_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_team_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles_admin_safe: {
        Row: {
          account_locked_at: string | null
          address_autocomplete_enabled: boolean | null
          address_autocomplete_provider: string | null
          admin_override: boolean | null
          admin_override_at: string | null
          admin_override_by: string | null
          admin_override_notes: string | null
          avatar_url: string | null
          billing_interval: string | null
          business_address: string | null
          business_address_line1: string | null
          business_address_line2: string | null
          business_city: string | null
          business_country: string | null
          business_name: string | null
          business_phone: string | null
          business_postal_code: string | null
          business_state: string | null
          cancel_at_period_end: boolean | null
          company_name: string | null
          created_at: string | null
          current_period_end: string | null
          daily_digest_email_enabled: boolean | null
          email: string | null
          email_verified: boolean | null
          id: string | null
          invoice_limit: number | null
          is_account_locked: boolean | null
          is_admin: boolean | null
          is_suspended: boolean | null
          name: string | null
          overage_rate: number | null
          payment_failure_count: number | null
          payment_failure_notice_sent_at: string | null
          phone: string | null
          plan_id: string | null
          plan_type: Database["public"]["Enums"]["plan_type"] | null
          quickbooks_company_name: string | null
          quickbooks_connected_at: string | null
          quickbooks_last_sync_at: string | null
          quickbooks_realm_id: string | null
          quickbooks_sync_enabled: boolean | null
          receive_collection_alerts: boolean | null
          receive_daily_digest: boolean | null
          receive_product_updates: boolean | null
          stripe_customer_id: string | null
          stripe_payment_link_url: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          suspended_at: string | null
          suspended_by: string | null
          suspended_reason: string | null
          trial_ends_at: string | null
          trial_used_at: string | null
          twilio_from_number: string | null
          updated_at: string | null
          welcome_email_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_locked_at?: string | null
          address_autocomplete_enabled?: boolean | null
          address_autocomplete_provider?: string | null
          admin_override?: boolean | null
          admin_override_at?: string | null
          admin_override_by?: string | null
          admin_override_notes?: string | null
          avatar_url?: string | null
          billing_interval?: string | null
          business_address?: string | null
          business_address_line1?: string | null
          business_address_line2?: string | null
          business_city?: string | null
          business_country?: string | null
          business_name?: string | null
          business_phone?: string | null
          business_postal_code?: string | null
          business_state?: string | null
          cancel_at_period_end?: boolean | null
          company_name?: string | null
          created_at?: string | null
          current_period_end?: string | null
          daily_digest_email_enabled?: boolean | null
          email?: string | null
          email_verified?: boolean | null
          id?: string | null
          invoice_limit?: number | null
          is_account_locked?: boolean | null
          is_admin?: boolean | null
          is_suspended?: boolean | null
          name?: string | null
          overage_rate?: number | null
          payment_failure_count?: number | null
          payment_failure_notice_sent_at?: string | null
          phone?: string | null
          plan_id?: string | null
          plan_type?: Database["public"]["Enums"]["plan_type"] | null
          quickbooks_company_name?: string | null
          quickbooks_connected_at?: string | null
          quickbooks_last_sync_at?: string | null
          quickbooks_realm_id?: string | null
          quickbooks_sync_enabled?: boolean | null
          receive_collection_alerts?: boolean | null
          receive_daily_digest?: boolean | null
          receive_product_updates?: boolean | null
          stripe_customer_id?: string | null
          stripe_payment_link_url?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspended_reason?: string | null
          trial_ends_at?: string | null
          trial_used_at?: string | null
          twilio_from_number?: string | null
          updated_at?: string | null
          welcome_email_sent_at?: string | null
        }
        Update: {
          account_locked_at?: string | null
          address_autocomplete_enabled?: boolean | null
          address_autocomplete_provider?: string | null
          admin_override?: boolean | null
          admin_override_at?: string | null
          admin_override_by?: string | null
          admin_override_notes?: string | null
          avatar_url?: string | null
          billing_interval?: string | null
          business_address?: string | null
          business_address_line1?: string | null
          business_address_line2?: string | null
          business_city?: string | null
          business_country?: string | null
          business_name?: string | null
          business_phone?: string | null
          business_postal_code?: string | null
          business_state?: string | null
          cancel_at_period_end?: boolean | null
          company_name?: string | null
          created_at?: string | null
          current_period_end?: string | null
          daily_digest_email_enabled?: boolean | null
          email?: string | null
          email_verified?: boolean | null
          id?: string | null
          invoice_limit?: number | null
          is_account_locked?: boolean | null
          is_admin?: boolean | null
          is_suspended?: boolean | null
          name?: string | null
          overage_rate?: number | null
          payment_failure_count?: number | null
          payment_failure_notice_sent_at?: string | null
          phone?: string | null
          plan_id?: string | null
          plan_type?: Database["public"]["Enums"]["plan_type"] | null
          quickbooks_company_name?: string | null
          quickbooks_connected_at?: string | null
          quickbooks_last_sync_at?: string | null
          quickbooks_realm_id?: string | null
          quickbooks_sync_enabled?: boolean | null
          receive_collection_alerts?: boolean | null
          receive_daily_digest?: boolean | null
          receive_product_updates?: boolean | null
          stripe_customer_id?: string | null
          stripe_payment_link_url?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspended_reason?: string | null
          trial_ends_at?: string | null
          trial_used_at?: string | null
          twilio_from_number?: string | null
          updated_at?: string | null
          welcome_email_sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles_team_safe: {
        Row: {
          company_name: string | null
          created_at: string | null
          email: string | null
          id: string | null
          name: string | null
          plan_type: Database["public"]["Enums"]["plan_type"] | null
          subscription_status: string | null
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          created_at?: string | null
          email?: string | null
          id?: string | null
          name?: string | null
          plan_type?: Database["public"]["Enums"]["plan_type"] | null
          subscription_status?: string | null
        }
        Update: {
          company_name?: string | null
          created_at?: string | null
          email?: string | null
          id?: string | null
          name?: string | null
          plan_type?: Database["public"]["Enums"]["plan_type"] | null
          subscription_status?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_team_invite: {
        Args: { p_token: string; p_user_id: string }
        Returns: Json
      }
      accessible_account_ids: { Args: { p_user_id: string }; Returns: string[] }
      account_receivables_summary: {
        Args: { p_account_id: string; p_today: string }
        Returns: {
          currencies: string[]
          dated_invoice_count: number
          debtor_id: string
          max_dpd: number
          overdue_count: number
          total_dpd: number
        }[]
      }
      calculate_aging_bucket: {
        Args: { due_date: string; payment_date?: string }
        Returns: string
      }
      can_access_account_data: {
        Args: { p_data_owner_id: string; p_user_id: string }
        Returns: boolean
      }
      can_access_organization: {
        Args: { p_org_id: string; p_user_id: string }
        Returns: boolean
      }
      can_access_program: {
        Args: { p_program_id: string; p_write: boolean }
        Returns: boolean
      }
      can_approve_clm_instance: {
        Args: { p_instance_id: string; p_user_id: string }
        Returns: boolean
      }
      can_edit_clm_instance: {
        Args: { p_instance_id: string; p_user_id: string }
        Returns: boolean
      }
      can_revert_clm_instance: {
        Args: { p_instance_id: string; p_user_id: string }
        Returns: boolean
      }
      can_seal_clm_instance: {
        Args: { p_instance_id: string; p_user_id: string }
        Returns: boolean
      }
      can_view_clm_instance: {
        Args: { p_instance_id: string; p_user_id: string }
        Returns: boolean
      }
      can_write_as_account: {
        Args: { p_account_id: string; p_user_id: string }
        Returns: boolean
      }
      charge_ai_report_refresh: {
        Args: {
          p_account_id: string
          p_report_name: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      check_action_rate_limit: {
        Args: {
          p_action_type: string
          p_block_duration_minutes?: number
          p_identifier: string
          p_max_requests?: number
          p_window_minutes?: number
        }
        Returns: Json
      }
      check_daily_usage: {
        Args: { p_limit?: number; p_usage_type: string; p_user_id: string }
        Returns: Json
      }
      check_rate_limit: {
        Args: { p_email: string; p_ip_address: string }
        Returns: {
          attempts_count: number
          is_locked: boolean
          locked_until: string
        }[]
      }
      claim_contact_request_notification: {
        Args: { p_email: string; p_request_id: string }
        Returns: {
          billing_system: string | null
          company: string
          created_at: string
          email: string
          id: string
          message: string | null
          monthly_invoices: string | null
          name: string
          notification_claimed_at: string | null
          team_size: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "contact_requests"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_inbound_emails_for_processing: {
        Args: { batch_limit?: number }
        Returns: {
          id: string
        }[]
      }
      clean_old_login_attempts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_background_logs: {
        Args: { p_batch_limit?: number; p_retention_days?: number }
        Returns: Json
      }
      cleanup_dismissed_user_alerts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_oauth_states: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_rate_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_support_access_log: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      clm_can_final_approve: {
        Args: { p_instance_id: string; p_user_id: string }
        Returns: boolean
      }
      clm_compute_readiness: { Args: { p_instance_id: string }; Returns: Json }
      clm_current_actor: {
        Args: Record<PropertyKey, never>
        Returns: {
          actor_email: string
          actor_id: string
          actor_name: string
        }[]
      }
      clm_finalize_instance: {
        Args: { p_instance_id: string; p_note?: string }
        Returns: Json
      }
      clm_instance_role: {
        Args: { p_instance_id: string; p_user_id: string }
        Returns: string
      }
      clm_open_new_draft_version: {
        Args: { p_instance_id: string }
        Returns: string
      }
      clm_revert_to_version: {
        Args: { p_target_version_id: string }
        Returns: string
      }
      clm_review_version: {
        Args: { p_decision: string; p_note?: string; p_version_id: string }
        Returns: undefined
      }
      clm_seal_version: { Args: { p_version_id: string }; Returns: undefined }
      clm_submit_version_for_review: {
        Args: { p_version_id: string }
        Returns: undefined
      }
      confirm_stripe_email_connection: {
        Args: {
          p_account_id: string
          p_actor_id: string
          p_confirmed: boolean
          p_debtor_id: string
          p_stripe_customer_id: string
          p_stripe_email: string
        }
        Returns: Json
      }
      consume_asc606_credits: {
        Args: {
          _account_id: string
          _amount: number
          _assessment_id: string
          _contract_id: string
          _user_id: string
        }
        Returns: Json
      }
      consume_platform_credits: {
        Args: {
          _account_id: string
          _amount: number
          _note?: string
          _reference_id?: string
          _service: string
          _user_id?: string
        }
        Returns: Json
      }
      consumption_admin_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      consumption_apply_payment: {
        Args: {
          p_amount_usd: number
          p_currency: string
          p_payment_id: string
          p_purchase_id: string
          p_session_id: string
        }
        Returns: Json
      }
      consumption_complete: {
        Args: {
          p_event_id: string
          p_provider_reference: string
          p_successful_quantity: number
        }
        Returns: Json
      }
      consumption_release: {
        Args: { p_event_id: string; p_reason: string }
        Returns: Json
      }
      consumption_reserve: {
        Args: {
          p_actor: string
          p_agent?: string
          p_key: string
          p_organization_id: string
          p_quantity: number
          p_service: string
        }
        Returns: Json
      }
      create_default_outreach_templates: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      ensure_clm_draft_version: {
        Args: { p_instance_id: string }
        Returns: string
      }
      generate_invite_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_reference_id: {
        Args: { prefix: string; target_table: string }
        Returns: string
      }
      generate_referral_code: { Args: { p_user_id: string }; Returns: string }
      get_available_referral_credits: {
        Args: { p_user_id: string }
        Returns: number
      }
      get_billable_seat_count: {
        Args: { p_account_id: string }
        Returns: number
      }
      get_effective_account_id: { Args: { p_user_id: string }; Returns: string }
      get_invoice_usage_month: {
        Args: { p_account_id: string }
        Returns: number
      }
      get_owner_account_info: {
        Args: { p_account_id: string }
        Returns: {
          avatar_url: string
          billing_interval: string
          business_address_line1: string
          business_address_line2: string
          business_city: string
          business_country: string
          business_name: string
          business_phone: string
          business_postal_code: string
          business_state: string
          company_name: string
          current_period_end: string
          email: string
          id: string
          is_account_locked: boolean
          name: string
          plan_type: string
          stripe_payment_link_url: string
          subscription_status: string
          trial_ends_at: string
        }[]
      }
      get_payment_plan_by_token: { Args: { p_token: string }; Returns: Json }
      get_public_ar_page: { Args: { p_token: string }; Returns: Json }
      get_public_invoice: { Args: { p_token: string }; Returns: Json }
      get_referral_credits_for_plan: {
        Args: { p_plan_type: string }
        Returns: number
      }
      get_safe_team_profile: {
        Args: { p_account_id: string }
        Returns: {
          avatar_url: string
          billing_interval: string
          business_name: string
          company_name: string
          email: string
          id: string
          name: string
          plan_type: string
          stripe_customer_id: string
          stripe_subscription_id: string
          subscription_status: string
          trial_ends_at: string
        }[]
      }
      get_user_organization_id: { Args: { p_user_id: string }; Returns: string }
      has_active_support_access: {
        Args: { p_account_id: string }
        Returns: boolean
      }
      has_active_support_write_access: {
        Args: { p_account_id: string }
        Returns: boolean
      }
      has_program_hub_access: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      invoice_credit_allowance: {
        Args: { p_account_id: string }
        Returns: number
      }
      invoice_open_balance: {
        Args: {
          p_amount: number
          p_archived: boolean
          p_outstanding: number
          p_status: string
        }
        Returns: number
      }
      is_account_manager: {
        Args: { _account_id: string; _user_id: string }
        Returns: boolean
      }
      is_active_support_user: { Args: { p_user_id: string }; Returns: boolean }
      is_asc606_admin: {
        Args: { _account_id: string; _user_id: string }
        Returns: boolean
      }
      is_assigned_support_for_account: {
        Args: { p_account_id: string; p_user_id: string }
        Returns: boolean
      }
      is_email_blocked: { Args: { check_email: string }; Returns: boolean }
      is_email_whitelisted: { Args: { check_email: string }; Returns: boolean }
      is_recouply_admin: { Args: { _user_id: string }; Returns: boolean }
      is_self_or_trusted_caller: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      is_support_with_access: {
        Args: { p_account_id: string; p_user_id: string }
        Returns: boolean
      }
      is_support_with_write_access: {
        Args: { p_account_id: string; p_user_id: string }
        Returns: boolean
      }
      is_team_member_of_account: {
        Args: { p_account_id: string; p_user_id: string }
        Returns: boolean
      }
      is_user_suspended: { Args: { _user_id: string }; Returns: boolean }
      log_audit_event: {
        Args: {
          p_action_type: string
          p_metadata?: Json
          p_new_values?: Json
          p_old_values?: Json
          p_resource_id?: string
          p_resource_type: string
          p_user_id: string
        }
        Returns: string
      }
      log_document_access: {
        Args: { p_action: string; p_document_id: string; p_metadata?: Json }
        Returns: string
      }
      merge_debtors: {
        Args: {
          p_duplicate_debtor_ids: string[]
          p_primary_debtor_id: string
          p_user_id: string
        }
        Returns: Json
      }
      monthly_platform_service_usage: {
        Args: { p_account_id: string; p_month: string }
        Returns: Json
      }
      recompute_live_contract_usage: {
        Args: { _user_id?: string }
        Returns: {
          account_id: string | null
          active_contracts: number
          amount_cents: number
          billable_contracts: number
          computed_at: string
          created_at: string
          currency: string
          id: string
          included_contracts: number
          last_synced_stripe_at: string | null
          period_month: string
          plan_type: string | null
          unit_price_cents: number
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "live_contract_usage_monthly"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      refresh_invoice_aging_buckets: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      refresh_monthly_invoice_usage: {
        Args: { p_account_id: string }
        Returns: number
      }
      request_clm_revision_review: {
        Args: { p_emails: string[]; p_revision_id: string }
        Returns: undefined
      }
      revert_clm_revision: {
        Args: { p_note?: string; p_revision_id: string }
        Returns: string
      }
      review_clm_revision: {
        Args: {
          p_decision: string
          p_note?: string
          p_override_body?: string
          p_revert_on_reject?: boolean
          p_revision_id: string
        }
        Returns: undefined
      }
      rotate_ar_page_token: { Args: { p_user_id: string }; Returns: string }
      save_clm_section_draft: {
        Args: {
          p_body: string
          p_change_summary?: string
          p_section_id: string
          p_title?: string
        }
        Returns: string
      }
      seed_monthly_invoice_usage: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      set_contract_lifecycle: {
        Args: {
          p_confirm_void?: boolean
          p_import_id: string
          p_status: string
        }
        Returns: undefined
      }
      stop_idle_broadcast_worker: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      submit_clm_review_batch: {
        Args: {
          p_approver_email: string
          p_approver_name: string
          p_instance_id: string
          p_message: string
          p_revision_ids: string[]
        }
        Returns: string
      }
      validate_invite_token: { Args: { p_token: string }; Returns: Json }
      validate_support_impersonation: {
        Args: { p_target_account_id: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "owner" | "admin" | "member" | "viewer"
      channel_type: "email" | "sms"
      clm_doc_version_status:
        | "draft"
        | "pending"
        | "published"
        | "sealed"
        | "superseded"
      clm_kurt_recommendation_kind: "approve" | "request_changes" | "reject"
      debtor_type: "B2B" | "B2C"
      document_category:
        | "ACH"
        | "WIRE"
        | "W9"
        | "EIN"
        | "PROOF_OF_BUSINESS"
        | "CONTRACT"
        | "BANKING_INFO"
        | "TAX_DOCUMENT"
        | "OTHER"
      document_status:
        | "uploaded"
        | "pending_review"
        | "verified"
        | "expired"
        | "rejected"
      draft_status:
        | "pending_approval"
        | "approved"
        | "discarded"
        | "sent"
        | "skipped"
        | "cancelled"
        | "failed"
      invoice_status:
        | "Open"
        | "Paid"
        | "Disputed"
        | "Settled"
        | "InPaymentPlan"
        | "Canceled"
        | "FinalInternalCollections"
        | "PartiallyPaid"
        | "Voided"
        | "paid"
        | "canceled"
        | "open"
        | "cancelled"
        | "voided"
        | "void"
        | "disputed"
        | "settled"
        | "inpaymentplan"
        | "partiallypaid"
        | "partially_paid"
        | "finalinternalcollections"
        | "WrittenOff"
        | "Credited"
      outreach_log_status: "sent" | "failed" | "queued"
      outreach_status: "draft" | "scheduled" | "sent" | "failed"
      plan_type:
        | "free"
        | "starter"
        | "growth"
        | "pro"
        | "professional"
        | "solo_pro"
        | "launch"
      tone_type: "friendly" | "firm" | "neutral"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["owner", "admin", "member", "viewer"],
      channel_type: ["email", "sms"],
      clm_doc_version_status: [
        "draft",
        "pending",
        "published",
        "sealed",
        "superseded",
      ],
      clm_kurt_recommendation_kind: ["approve", "request_changes", "reject"],
      debtor_type: ["B2B", "B2C"],
      document_category: [
        "ACH",
        "WIRE",
        "W9",
        "EIN",
        "PROOF_OF_BUSINESS",
        "CONTRACT",
        "BANKING_INFO",
        "TAX_DOCUMENT",
        "OTHER",
      ],
      document_status: [
        "uploaded",
        "pending_review",
        "verified",
        "expired",
        "rejected",
      ],
      draft_status: [
        "pending_approval",
        "approved",
        "discarded",
        "sent",
        "skipped",
        "cancelled",
        "failed",
      ],
      invoice_status: [
        "Open",
        "Paid",
        "Disputed",
        "Settled",
        "InPaymentPlan",
        "Canceled",
        "FinalInternalCollections",
        "PartiallyPaid",
        "Voided",
        "paid",
        "canceled",
        "open",
        "cancelled",
        "voided",
        "void",
        "disputed",
        "settled",
        "inpaymentplan",
        "partiallypaid",
        "partially_paid",
        "finalinternalcollections",
        "WrittenOff",
        "Credited",
      ],
      outreach_log_status: ["sent", "failed", "queued"],
      outreach_status: ["draft", "scheduled", "sent", "failed"],
      plan_type: [
        "free",
        "starter",
        "growth",
        "pro",
        "professional",
        "solo_pro",
        "launch",
      ],
      tone_type: ["friendly", "firm", "neutral"],
    },
  },
} as const
