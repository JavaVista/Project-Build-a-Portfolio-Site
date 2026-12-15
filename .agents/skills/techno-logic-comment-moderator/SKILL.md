---
name: techno-logic-comment-moderator
description: >-
  Review, validate, and publish moderator-approved blog comments for techno-logic.us
  into src/data/approvedComments.ts from pasted Netlify Forms submissions or screenshots.
  Use when the user pastes Netlify Forms article-comments text, shares a screenshot of a
  submitted comment, or asks to add or remove an approved public comment on a blog article.
---

# Techno-Logic Comment Moderator

## Purpose

Safely add or remove moderator-approved public comments in `src/data/approvedComments.ts` for [https://techno-logic.us/](https://techno-logic.us/) while preserving privacy, security, and static-site integrity.

## Supported Inputs

Accept either:
- **Copy-pasted text** from **Netlify Dashboard → Forms → `article-comments`**
- **Screenshots** of a Netlify Forms submission

> **Netlify Paste Quirk:** Copy-pasting from Netlify Forms often concatenates field labels and values without a space (e.g., `Article Slugmy-slug`, `Display name (required)Jane Doe`, `...publicly on this article.accepted`) and may include a truncated preview line at the top. Always extract the full `Comment (required)` text, not the truncated summary line.

## Step-by-Step Workflow

### 1. Parse & Verify Submission Fields

Extract only these public fields:
- **`slug`**: from `Article Slug`
- **`authorName`**: from `Display name`
- **`body`**: from full `Comment` text
- **`publishedAt`**: `YYYY-MM-DD` (use the submission date; if Netlify shows "today" or a relative timestamp, resolve it to the current local calendar date)
- **`consent`**: confirm `public-display-consent` / acknowledgment is `accepted`

**Strict Privacy & Security Checks:**
1. **Never** copy IP addresses (e.g., `Received ... from 1.2.3.4`), email addresses, or private metadata into any repository file.
2. **Consent Gate:** If public display acknowledgment is not clearly `accepted`, stop and ask the author before adding the comment.
3. **Slug Verification:** Confirm `src/content/blog/<slug>.md` exists. If it does not exist, stop and report the mismatch.
4. **Content Safety Check:** Scan for spam, personal contact details (emails/phone numbers), malicious links, or HTML/script payloads. Flag any concern to the author before proceeding.
5. **Preserve Reader Voice:** Keep the commenter's original wording intact. Only correct unmistakable OCR artifacts if reading from a screenshot, and disclose any such correction in your summary.

### 2. Update `src/data/approvedComments.ts`

1. Read `src/data/approvedComments.ts`.
2. Generate a unique comment `id` in `YYYY-MM-DD-NN` format (e.g., `2026-12-14-01`), incrementing `NN` (`02`, `03`, ...) if the same slug already has comments on that date.
3. Add the entry under `RAW_APPROVED_COMMENTS[slug]` (creating the slug key if absent, or appending to the existing array).
4. Ensure all fields satisfy `ApprovedCommentSchema`:
   - `id`: 1–64 chars, letters/numbers/hyphens only
   - `authorName`: 2–60 chars, plain text
   - `publishedAt`: `YYYY-MM-DD`
   - `body`: 1–2,000 chars, plain text (use `\n\n` for paragraph breaks if present)

### 3. Removing an Approved Comment

If the user asks to remove a published comment:
1. Delete the matching entry from `RAW_APPROVED_COMMENTS` in `src/data/approvedComments.ts` (and remove the slug key if its array becomes empty).
2. Proceed to Step 4 to validate the build.

### 4. Validate

Run project checks:
```bash
npm run check
npm run build
```
*(In restricted sandboxes where Astro telemetry cannot write to user preferences, prefix with `ASTRO_TELEMETRY_DISABLED=1`.)*

Verify:
- `npm run check` exits with 0 errors and 0 warnings.
- `npm run build` succeeds (confirming build-time Zod schema validation passed).
- The escaped comment renders inside `dist/blog/<slug>/index.html`.

### 5. Report & Wait for Approval

Provide a concise summary showing:
- Target article slug and URL (`https://techno-logic.us/blog/<slug>/`)
- Exact comment entry added/removed (`id`, `authorName`, `publishedAt`, `body`)
- Confirmation that IP addresses and private metadata were excluded
- `npm run check` and `npm run build` results
- Reminder to delete the processed submission from **Netlify Dashboard → Forms → `article-comments`** once deployed

**Do NOT commit, push, merge, or deploy without explicit author approval.**
