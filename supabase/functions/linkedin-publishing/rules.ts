export type PostStatus = 'draft' | 'pending_approval' | 'approved' | 'scheduled' | 'published' | 'cancelled';
export const POST_LIMIT = 3000;
export function draftEditReset() {
  return { status: 'draft', approved_at: null, approved_by: null, scheduled_at: null } as const;
}
export function validatePost(body: string) {
  if (!body.trim()) throw new Error('Add post text before requesting approval.');
  if (body.length > POST_LIMIT) throw new Error('LinkedIn posts must be 3,000 characters or fewer.');
}
export function recouplySource(value: string | null | undefined): string | null {
  if (!value) return null;
  const url = new URL(value);
  if (url.protocol !== 'https:' || !['recouply.ai','www.recouply.ai'].includes(url.hostname) || url.username || url.password) throw new Error('Use a public Recouply.ai article or service link.');
  return url.href;
}
export function nextStatus(status: PostStatus, action: string): PostStatus {
  const transitions: Record<string, Partial<Record<PostStatus, PostStatus>>> = {
    submit: { draft: 'pending_approval', approved: 'pending_approval', scheduled: 'pending_approval' },
    approve: { pending_approval: 'approved' },
    schedule: { approved: 'scheduled', scheduled: 'scheduled' },
    cancel: { draft: 'cancelled', pending_approval: 'cancelled', approved: 'cancelled', scheduled: 'cancelled' },
    record_published: { approved: 'published', scheduled: 'published' },
  };
  const next = transitions[action]?.[status];
  if (!next) throw new Error('This action is not available for the current post status.');
  return next;
}
export function validateSchedule(value: string, now = Date.now()): string {
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp) || timestamp <= now) throw new Error('Choose a future publishing date.');
  return new Date(timestamp).toISOString();
}
export function publishedLink(value: string): string {
  const url = new URL(value);
  if (url.protocol !== 'https:' || !['www.linkedin.com','linkedin.com'].includes(url.hostname) || url.username || url.password || !/^\/(feed\/update|posts)\//.test(url.pathname)) throw new Error('Enter the published LinkedIn post link.');
  return url.href;
}
