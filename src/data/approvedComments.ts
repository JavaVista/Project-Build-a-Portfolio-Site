import { z } from 'astro/zod';

/**
 * Strip ASCII control characters other than newline (\n) when validating
 * manually approved public comments. All comment text is rendered strictly as
 * escaped plain text in Astro (never set:html).
 */
const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export const ApprovedCommentSchema = z.object({
  /** Unique identifier for the comment within an article (e.g., "2026-12-12-01"). */
  id: z
    .string()
    .trim()
    .min(1, 'Comment id is required')
    .max(64, 'Comment id must be 64 characters or fewer')
    .regex(/^[a-z0-9-]+$/i, 'Comment id must use letters, numbers, or hyphens'),
  /** Plain-text display name approved by the site owner. */
  authorName: z
    .string()
    .trim()
    .min(2, 'Author name must be at least 2 characters')
    .max(60, 'Author name must be 60 characters or fewer')
    .refine((val) => !CONTROL_CHARS_RE.test(val), 'Author name contains invalid control characters'),
  /** ISO calendar date (YYYY-MM-DD) when the comment was approved/published. */
  publishedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'publishedAt must use YYYY-MM-DD format'),
  /** Plain-text comment body. Rendered as escaped text paragraphs only. */
  body: z
    .string()
    .trim()
    .min(1, 'Comment body cannot be empty')
    .max(2000, 'Comment body must be 2000 characters or fewer')
    .refine((val) => !CONTROL_CHARS_RE.test(val), 'Comment body contains invalid control characters'),
});

export type ApprovedComment = z.infer<typeof ApprovedCommentSchema>;

const ApprovedCommentsBySlugSchema = z.record(
  z.string().min(1),
  z.array(ApprovedCommentSchema)
);

/**
 * Manually curated, moderator-approved public comments keyed by blog article slug.
 *
 * Moderation workflow (see docs/engagement-moderation.md):
 * 1. Review incoming private submissions in Netlify Forms -> "article-comments".
 * 2. Verify the reader checked public display consent and review for safety/relevance.
 * 3. Add the approved plain-text entry under the matching article slug below.
 * 4. Run `npm run check && npm run build` and deploy.
 *
 * Security note:
 * - Never store email addresses, IP addresses, or unmoderated submissions here.
 * - All strings are validated at build time and HTML-escaped at render time.
 */
const RAW_APPROVED_COMMENTS: Record<string, ApprovedComment[]> = {
  'ai-can-write-code-technical-communication': [
    {
      id: '2026-12-14-01',
      authorName: 'Eddie Boscana',
      publishedAt: '2026-12-14',
      body: 'Always enjoy your articles and content. This blog especially resonates with me, and reminds me that despite what many people will try to tell us, Prompt Engineering is going no where. A better prompt will always produce better results.',
    },
  ],
};

const VALIDATED_COMMENTS: Readonly<Record<string, readonly ApprovedComment[]>> =
  ApprovedCommentsBySlugSchema.parse(RAW_APPROVED_COMMENTS);

/**
 * Returns moderator-approved comments for a given article slug,
 * sorted chronologically (oldest first).
 */
export function getApprovedComments(slug: string): readonly ApprovedComment[] {
  const entries = VALIDATED_COMMENTS[slug] ?? [];
  return [...entries].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
}
