# SEO Checklist — get found when someone searches "Ramduth Rajesh"

The code now handles the technical SEO. This checklist covers the parts that
live outside the code: hosting settings, Google Search Console and backlinks.
Do them in order after (or while) deploying to Netlify.

## 1. Netlify environment variables (required)

**Netlify → Site configuration → Environment variables**, add:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your live URL, e.g. `https://ramduth-rajesh.netlify.app` (no trailing slash) |
| `GOOGLE_SITE_VERIFICATION` | The token from Google Search Console (step 2) — add after step 2 |

`NEXT_PUBLIC_SITE_URL` is what the canonical URLs, sitemap and social preview
tags are built from. Without it, they would point at `localhost`. (Netlify also
exposes the site URL as `URL` automatically, which the code uses as a fallback.)
After adding/changing a variable, **redeploy** so the build picks it up.

## 2. Google Search Console (required)

This is how you tell Google your site exists and see how it ranks.

1. Go to https://search.google.com/search-console and add a property of type
   **URL prefix** → your Netlify URL (`https://...netlify.app`).
2. Choose the **HTML tag** verification method, copy the `content="..."` token.
3. Put that token in `GOOGLE_SITE_VERIFICATION` on Netlify (step 1) and
   redeploy. The site then serves
   `<meta name="google-site-verification" content="...">`.
4. Back in Search Console, click **Verify**.
5. Once verified, submit your sitemap: **Sitemaps → enter `sitemap.xml` → Submit**.

Sitemaps are generated automatically at `/sitemap.xml` and crawlers are pointed
to it from `/robots.txt` — both built by the app.

## 3. Request indexing (fast-forward the first crawl)

In Search Console, paste your homepage URL in the top search bar and click
**Request indexing**. New sites can otherwise take weeks to be crawled.

## 4. Backlinks — the part that actually wins the ranking

For a personal-name search, Google ranks pages that other sites vouch for.
Make sure these all point at your portfolio:

- **GitHub profile** → website field → your portfolio URL
- **LinkedIn** → contact info / featured → your portfolio URL
- Any other profiles you have (dev.to, Medium, X, university pages, hackathons,
  freelance listings). Each one is a vote for your site.

Your GitHub (`github.com/ramduth-rajesh`) and LinkedIn are already wired into
the site's structured data (`sameAs`), which helps Google connect those
profiles to the portfolio as the same person.

## 5. Content that matches the searches you want

Google matches what's written on the page to what people type. The portfolio
already repeats your name and role in the right places (title tag, h1, meta
description, Open Graph). Keep that pattern as you edit content in the Admin
Panel:

- **Admin → Site Settings**: keep **Site Title** in the form
  `Ramduth Rajesh — Full Stack Developer` and write a
  **Meta Description** (~150 chars) mentioning your name, role and specialties.
- **SEO Keywords** there feed the `keywords` meta tag (Google ignores that tag,
  but it documents intent — no harm).
- Use your full name in the About page text and project descriptions, not just
  the hero.

## 6. After launch — verify it worked

1. Google `site:your-domain.netlify.app` → pages should appear.
2. Google your name → the portfolio should show with the title
   `Ramduth Rajesh — Full Stack Developer`.
3. Check the rich result: https://search.google.com/test/rich-results with your
   homepage URL — the Person/WebSite structured data should validate.
4. Share a page in a chat app — the generated 1200×630 preview card should
   appear (served at `/og`).

## Timeline expectations

Technical SEO is done the moment you deploy. Ranking #1 for "Ramduth Rajesh"
typically takes **days to a few weeks** after Google indexes the site, and
mostly depends on step 4 (backlinks) — the site itself is now telling Google
everything it needs to know.
