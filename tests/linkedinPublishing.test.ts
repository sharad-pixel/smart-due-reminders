import { test, expect } from 'bun:test';
import { draftEditReset, nextStatus, recouplySource, publishedLink, validatePost, validateSchedule } from '../supabase/functions/linkedin-publishing/rules';
test('editing resets approval and the planned publishing date', () => {
 expect(draftEditReset()).toEqual({status:'draft',approved_at:null,approved_by:null,scheduled_at:null});
});
test('posts require approval before planning or recording publication', () => {
 expect(() => nextStatus('draft','schedule')).toThrow();
 expect(() => nextStatus('pending_approval','record_published')).toThrow();
 expect(nextStatus('draft','submit')).toBe('pending_approval');
 expect(nextStatus('pending_approval','approve')).toBe('approved');
 expect(nextStatus('approved','schedule')).toBe('scheduled');
});
test('published and cancelled posts cannot be resubmitted or scheduled', () => {
 expect(() => nextStatus('published','submit')).toThrow();
 expect(() => nextStatus('cancelled','schedule')).toThrow();
});
test('post text is required and limited to LinkedIn character allowance', () => {
 expect(() => validatePost(' ')).toThrow();
 expect(() => validatePost('x'.repeat(3001))).toThrow();
 expect(() => validatePost('x'.repeat(3000))).not.toThrow();
});
test('source links are limited to the public Recouply website', () => {
 expect(recouplySource('https://recouply.ai/services')).toBe('https://recouply.ai/services');
 expect(() => recouplySource('https://recouply.ai.evil.test')).toThrow();
 expect(() => recouplySource('http://localhost')).toThrow();
});
test('planned posting requires a future valid date', () => {
 expect(() => validateSchedule('bad',1000)).toThrow();
 expect(() => validateSchedule('1970-01-01T00:00:00Z',1000)).toThrow();
 expect(validateSchedule('2030-01-01T00:00:00Z',1000)).toBe('2030-01-01T00:00:00.000Z');
});
test('manual publication records require a LinkedIn post URL', () => {
 expect(publishedLink('https://www.linkedin.com/feed/update/urn:li:share:123')).toContain('linkedin.com/feed/update/');
 expect(() => publishedLink('https://evil.test/posts/123')).toThrow();
 expect(() => publishedLink('https://www.linkedin.com/company/recouply')).toThrow();
});
