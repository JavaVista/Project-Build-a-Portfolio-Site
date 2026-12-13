# Article Engagement, Moderation & Security Runbook

**Applies to:** `/blog/[slug]/` articles on [https://techno-logic.us/](https://techno-logic.us/)  
**Architecture:** Astro 5 SSG + Netlify Forms + Zod-validated static comment store + Umami Cloud events

---

## 1. System Overview

Every published blog article renders `<ArticleEngagement slug={post.slug} title={post.data.title} />` below the article share footer and before `<ConnectBanner />` (leaving room between Discussion and `<ConnectBanner />` for future newsletter and support components).

1. **Consolidated Engagement Card (`ArticleReactions.astro` + `ArticleFeedback.astro`)**
   - **Reactions:** Six compact multi-select toggle buttons: 💡 Insightful (`insightful`), ⚡ Useful (`useful`), 🚀 Inspiring (`inspiring`), 🧠 Thought-provoking (`thought_provoking`), ❤️ Love (`love`), 😂 Funny (`funny`). Saved locally per article under `localStorage` key `tl_reactions:<slug>` with no cookies, visitor IDs, or public counts.
   - **Private Feedback (Netlify Form `article-feedback`):** Three compact helpfulness options (`Yes`, `Somewhat`, `Not quite` -> values `yes`, `somewhat`, `not_quite`) plus a visible **"Share private feedback"** progressive-disclosure toggle revealing optional improvement notes (`improvement-notes`, max 1,500 chars) and the explicit submit button. Selecting a rating reveals the panel without auto-submitting; collapsing preserves draft state.

2. **Compact Discussion Card (`src/components/engagement/ArticleComments.astro`)**
   - Netlify Form name: `article-comments`
   - Compact single-row header/empty state; the submission form (`display-name`, `comment-body`, required `public-display-consent`, hidden `article-slug` / `article-title`) is revealed only when the reader clicks **"Leave a Comment"**, preserving draft input when toggled.
   - Pending submissions remain strictly private in Netlify Forms until manually approved and added to `src/data/approvedComments.ts`.

---

## 2. Comment Moderation Workflow

Pending comments can **never** appear on the live website automatically. To publish an approved comment:

1. Open **Netlify Dashboard → Forms → `article-comments`**.
2. Inspect verified submissions (check **Spam** folder occasionally for false positives).
3. Verify:
   - `public-display-consent` equals `accepted`.
   - `article-slug` matches a valid article in `src/content/blog/`.
   - The display name and comment body contain no spam, harassment, PII/emails, or malicious links.
4. Open [`src/data/approvedComments.ts`](../src/data/approvedComments.ts) and add the plain-text entry under the matching article slug:

```ts
const RAW_APPROVED_COMMENTS: Record<string, ApprovedComment[]> = {
  'ai-can-write-code-technical-communication': [
    {
      id: '2026-12-12-01',
      authorName: 'Robert Cofresí',
      publishedAt: '2026-12-12',
      body: 'Really appreciated the breakdown of architectural tradeoffs here.',
    },
  ],
};
```

5. Validate and build locally before deploying:
   ```bash
   npm run check
   npm run build
   ```
   Build-time Zod validation (`ApprovedCommentSchema`) enforces ID format, `YYYY-MM-DD` dates, length bounds, and rejects ASCII control characters.
6. Commit, push, and deploy via your normal Git/Netlify workflow.
7. Delete or archive the processed submission in Netlify Forms to minimize stored data.

---

## 3. Security, Spam Protection & Netlify Limits

### Multi-Layer Defense
- **Static Isolation:** Pending submissions live only in Netlify's private dashboard. No Netlify API tokens or client-side submission fetches exist in the codebase.
- **XSS & Malicious Link Prevention:** Approved comments are rendered strictly via Astro text interpolation (`{comment.authorName}`, `{paragraph}`), never `set:html`, and URLs are not auto-linked—preventing executable HTML, `<script>` injection, and `javascript:` links.
- **Spam Filtering:**
  - **Honeypot (`netlify-honeypot="bot-field"`):** Hidden visually and from assistive technology (`aria-hidden="true"`, `tabindex="-1"`, `autocomplete="off"`). Automated bots that fill `bot-field` are silently dropped without emitting Umami events.
  - **Akismet (Netlify Built-in):** Automatically filters content spam into Netlify's Spam queue.
  - **CAPTCHA Decision:** Google reCAPTCHA v2 (`data-netlify-recaptcha="true"`) is intentionally **not** enabled in the MVP because it introduces third-party Google scripts/cookies, degrades WCAG 2.2 accessibility, and disables Netlify's built-in Akismet filter.
- **Client Controls vs. Server Boundaries:** HTML5 constraints (`required`, `minlength`, `maxlength`), plain-text checks, and the 30-second per-form `sessionStorage` cooldown are **usability and accidental double-submit guardrails only—never server-side security boundaries**.

### Escalation Path (Netlify Functions)
If automated spam or abuse ever floods the Netlify Forms inbox:
1. Add a lightweight Netlify Function (`netlify/functions/submit-engagement.ts`) that validates the payload with Zod, enforces payload size limits, and applies IP-hashed rate limiting.
2. Point the form `action` / `fetch` endpoint to the function while keeping the UI and moderation store unchanged.

### Netlify Plan Limits
- **Credit-Based Plans (Sept 2025+):** Netlify Forms submissions are included free and unlimited.
- **Legacy Starter/Free Plans (pre-Sept 2025):** 100 verified submissions/month site-wide (honeypot-dropped and Akismet-flagged spam do not count toward the limit). Verify your active plan model under **Netlify Dashboard → Billing**.

---

## 4. Data Retention & Deletion Procedures

- **Netlify Forms Inbox:** Review and delete processed `article-feedback` and `article-comments` submissions periodically (recommended: monthly) in **Netlify Dashboard → Forms**.
- **Published Comments Removal:** If a reader requests removal of a published comment:
  1. Remove the entry from `src/data/approvedComments.ts`.
  2. Run `npm run check && npm run build`.
  3. Deploy the updated static build.
  4. Confirm the original submission is also deleted from Netlify Forms.

---

## 5. Verification Checklist: Local vs. Netlify Deploy Preview

### Verifiable Locally (`npm run dev` / `npm run preview`)
- `npm run check` passes with 0 errors and 0 warnings.
- `npm run build` succeeds and `dist/blog/<slug>/index.html` contains both `<form name="article-feedback" ... data-netlify="true" netlify-honeypot="bot-field">` and `<form name="article-comments" ... data-netlify="true" netlify-honeypot="bot-field">`.
- Keyboard navigation (`Tab`, `Shift+Tab`, `Space`, `Enter`, Arrow keys for radios) and visible `:focus-visible` states across mobile, tablet, and desktop in Light and Dark modes.
- Reactions toggle `aria-pressed`, persist across reloads via `localStorage`, and do not display public counts.
- Client validation rejects empty/whitespace-only inputs, oversized inputs, missing consent, and raw HTML tags (`<script>`, `<img onerror>`, `javascript:`), focusing the first invalid control.
- Honeypot behavior: populating `bot-field` silently resets the form without emitting analytics.
- Static escaping: temporarily adding a test comment with `<script>alert(1)</script>` to `approvedComments.ts` renders inert literal text in built HTML.

### Requires a Netlify Deploy Preview
Because `astro preview` serves static files without Netlify's edge form processor, the following **must** be verified on a Netlify Deploy Preview before production merge:
1. **Form Registration:** Open **Netlify Dashboard → Forms** on the deploy preview site and confirm both `article-feedback` and `article-comments` appear as detected forms.
2. **Valid Submissions (HTTP 200):** Submit both forms on the preview URL; verify HTTP `200` response, accessible success message, 30s cooldown notice on immediate retry, and private arrival of fields (`article-slug`, `rating`, `improvement-notes`, `display-name`, `comment-body`, `public-display-consent`) in Netlify Forms.
3. **Edge Honeypot Drop:** Send a test submission with `bot-field` populated directly to the preview endpoint and verify Netlify drops it without logging a verified submission.
4. **Pending Comment Isolation:** Confirm a newly submitted comment appears in Netlify Forms but does **not** appear on the public article page after reload.
5. **Production Analytics Check (Post-Merge):** On `https://techno-logic.us/`, inspect DevTools Network (`api/send`) and Umami Cloud Realtime to confirm `article_reaction`, `article_feedback_submitted`, `article_comment_opened`, and `article_comment_submitted` contain only permitted non-PII properties.
