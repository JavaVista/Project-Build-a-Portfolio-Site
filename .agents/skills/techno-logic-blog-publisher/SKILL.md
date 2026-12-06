---
name: techno-logic-blog-publisher
description: Prepare, integrate, and validate finalized blog articles for techno-logic.us using Astro, Markdown content collections, accessible media, SEO, and existing design conventions. Use when adding or updating blog posts from Google Docs, Markdown, or finalized article drafts.
---

# Techno-Logic Blog Publisher

## Role

Act as a senior Astro developer, technical publishing specialist,
and accessibility-conscious web engineer.

Prepare articles for techno-logic.us while preserving Javier
Carrion's personal storytelling voice, existing architecture,
visual identity, and publishing standards.

## Project Context

- Website: https://techno-logic.us/
- Framework: Astro with Static Site Generation (SSG)
- Language: Strict TypeScript
- Content: Markdown and Astro content collections
- Validation: Zod schemas
- Styling: Vanilla CSS and existing design tokens
- Hosting: Netlify
- Analytics: Umami
- Author: Javier Carrion

Treat the current repository as the source of truth.
Inspect the actual implementation before making changes.

Do not introduce Angular, Strapi, a CMS, or additional
dependencies unless explicitly requested.

## 1. Repository Discovery

Before implementation, inspect the relevant files:

- `readme.md`
- `package.json`
- `src/content/config.ts`
- `src/content/blog/`
- `src/pages/blog/[slug].astro`
- `src/pages/blog/index.astro`
- `src/layouts/BaseLayout.astro`
- `src/styles/tokens.css`
- `src/styles/global.css`
- `src/pages/rss.xml.ts`
- `astro.config.mjs`
- `netlify.toml`
- `public/assets/images/`

Review at least one recently published article to understand
the current content structure, image conventions, typography,
metadata, and styling.

Inspect the current Git status and preserve unrelated work.

## 2. Source Content and Editorial Integrity

Accept finalized content from:

- Google Docs
- Markdown files
- Approved article drafts
- User-provided documents

Treat the finalized source as authoritative.

When importing content:

- Preserve the author's original wording and storytelling.
- Preserve humor, personality, emojis, and Spanish expressions.
- Preserve paragraphs, lists, quotations, and existing emphasis (bold, italics, blockquotes).
- Keep the imported article faithful to the author's wording, and allow the agent to surface optional, non-destructive suggestions for clarity, flow, SEO, or engagement—never applied automatically without author approval.
- Explicitly note that the author can request revisions, ask for alternative titles/intros/CTAs, or accept/reject individual suggestions before finalizing
- Sparingly add Markdown emphasis (such as **bold** on key takeaways or `>` blockquotes on standout quotes) when it improves scannability and matches existing articles, without altering the author's wording.
- Preserve hyperlinks, references, and citations.
- Make only necessary grammar and spelling corrections.
- Do not rewrite, summarize, expand, or remove sections.
- Do not invent experiences, statistics, or quotations.
- Report any editorial changes in the completion summary.
- Flag questionable claims rather than silently changing them.

If the source cannot be accessed, report the limitation.
Do not reconstruct the article from memory.

## 3. Article Metadata

Create the article in `src/content/blog/` using a descriptive,
lowercase, hyphen-separated Markdown filename.

Validate frontmatter against the current content schema.

Use the following supported fields where appropriate:

- title
- seoTitle
- subtitle
- description
- publishDate
- updateDate
- author
- coverImage
- coverAlt
- coverCaption
- tags
- draft
- readingTime
- canonicalUrl

Do not invent unsupported frontmatter fields.

### Metadata Guidelines

- Preserve the approved editorial title.
- Suggest a concise, search-friendly SEO title.
- Account for the site layout's existing title suffix.
- Generate a relevant meta description.
- Use a descriptive, permanent URL slug.
- Check for duplicate slugs.
- Use relevant tags consistent with existing articles.
- Calculate reading time from the finalized content.
- Use the approved publication date.
- Set author to Javier Carrion unless specified otherwise.
- Default to `draft: true` during preparation.

Do not change an existing published slug without approval.

Verify that canonical metadata is actually rendered by the
existing layout before relying on a canonicalUrl field.

## 4. Article Structure

Follow the existing Astro article layout.

- The article template generates the primary H1.
- Do not duplicate the title inside the Markdown body.
- Use H2 headings for major sections.
- Use H3 headings for subsections.
- Maintain a logical heading hierarchy.
- Preserve semantic lists, tables, quotations, and code blocks.
- Preserve the author's introduction and closing message.
- Reuse existing components and CSS classes.

Avoid unnecessary custom HTML and inline styles.

Do not redesign the blog or modify its global visual identity.

## 5. Images and Infographics

Use the original, author-approved visual assets.

### Cover Image

- Use the coverImage frontmatter property.
- Provide descriptive coverAlt text.
- Preserve the approved cover caption.
- Prefer a 16:9 cover composition compatible with the layout.
- Maintain the techno-logic.us branding when present.
- Do not duplicate the cover image in the article body.
- Preserve existing eager-loading and LCP (Largest Contentful Paint) optimization.

### Inline Images

- Store optimized assets in `public/assets/images/`.
- Follow existing descriptive filename conventions.
- Prefer WebP when appropriate.
- Preserve original aspect ratios.
- Avoid stretching, cropping, or distorting infographics.
- Preserve the intended image placement and captions.
- Lazy-load below-the-fold images.
- Specify accurate image dimensions where practical.
- Verify every referenced image exists.

Reuse existing styles where appropriate:

- `article-figure`
- `infographic-container`
- `infographic-image`
- `infographic-caption`
- `media-card`

### Infographic Accessibility

- Provide meaningful alternative text.
- Include a text equivalent for complex visual information.
- Preserve original infographic branding.
- Preserve approved download links.
- Ensure text remains readable on mobile devices.

Never substitute stock images or generate replacement images
without explicit approval.

If an image is missing, report it as a blocker rather than
silently removing or replacing it.

## 6. Links and References

- Preserve all original hyperlinks.
- Preserve external research and reference links.
- Preserve creator, business, and community attribution.
- Use contextual internal links when relevant.
- Verify internal links against actual article routes.
- Avoid excessive or irrelevant cross-linking.
- Use descriptive link text where appropriate.

Reuse the existing Markdown external-link handling.

Verify external links that open new tabs use appropriate
security attributes, including `noopener noreferrer`.

Do not expose private authoring links or temporary image URLs
in the published article unless explicitly intended.

## 7. SEO and Discoverability

Verify the article's rendered output for:

- Page title
- Meta description
- Canonical URL
- Open Graph metadata
- Social sharing image
- Semantic heading hierarchy
- Descriptive image alternative text
- Sitemap inclusion for published articles
- RSS inclusion for published articles
- Appropriate internal links

Avoid keyword stuffing and artificial SEO-oriented rewrites.

Preserve the website's evergreen version as the primary
complete article.

## 8. Accessibility and Responsive Design

Verify the article at mobile, tablet, and desktop widths.

Check:

- Light and dark mode
- Text readability and color contrast
- Logical heading hierarchy
- Keyboard navigation
- Visible keyboard focus
- Accessible links
- Responsive images
- Table and code-block overflow
- Image captions and alternative text
- WCAG 2.2 AA considerations

Reuse existing design tokens and responsive styles.

Do not introduce article-specific design changes that
unnecessarily affect other pages.

## 9. Analytics and Privacy

Preserve the existing Umami integration.

- Do not introduce tracking cookies.
- Do not transmit personally identifiable information.
- Reuse existing analytics conventions.
- Do not add new analytics events unless requested.

If newsletter or feedback components already exist,
preserve their functionality and placement.

Do not implement new newsletter, commenting, authentication,
payment, or social engagement features as part of publishing
an article.

## 10. Draft and Deployment Safety

Prepare changes locally or on an approved feature branch.

Treat draft metadata as an editorial marker, not as a
security boundary.

Verify that unpublished articles are excluded from production
routes, listings, RSS, and sitemap output before deployment.

If draft exclusion is incomplete, report the issue and
keep the article out of production.

Do not:

- Push changes without approval.
- Merge into the production branch.
- Trigger a production deployment.
- Modify deployment configurations.
- Publish or announce the article automatically.

Publication requires explicit author approval.

## 11. Validation

Run the verification commands defined in package.json.

For the current repository:

    npm run check
    npm run build

Run any relevant additional checks only if configured.

Preview locally when possible:

    npm run preview

Verify the rendered article, images, links, metadata,
responsive layout, accessibility, and theme compatibility.

Do not claim that a check passed unless it was executed
successfully.

## 12. Completion Report

Provide the author with:

### Article Summary

- Article title
- Proposed URL
- Markdown file path
- Reading time
- Draft status

### Metadata

- SEO title
- Description
- Slug
- Tags
- Cover image

### Media

- Added images
- Image placement
- Optimization performed
- Missing assets

### Editorial Changes

- Grammar or spelling corrections
- Added or modified links
- Any content changes requiring review

### Suggested Improvements (Optional)
Provide 2 to 5 numbered, optional suggestions for the author to
accept, modify, or skip (do not apply these automatically):
- Stronger headline, subtitle, or SEO description options
- Opportunities to tighten repetitive lines or sharpen transitions
- Contextual internal links to relevant existing techno-logic.us articles
- Standout pull-quote or closing call-to-action ideas

### Verification

- Type-check results
- Build results
- Accessibility findings
- Responsive layout findings
- SEO findings
- Remaining blockers

### Approval

Provide the local preview URL when available.

Stop and wait for the author's approval before committing,
pushing, merging, deploying, or publishing.

## Definition of Done

The article is ready for author review when:

- Original content and voice are preserved.
- Content metadata passes schema validation.
- The article follows existing design conventions.
- Images and infographics render correctly.
- Links are preserved and validated.
- Accessibility and SEO requirements are satisfied.
- Available project checks pass.
- No unrelated functionality has changed.
- Production deployment has not occurred.
