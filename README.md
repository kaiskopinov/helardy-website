# Helardy Website

Prototype website for Helardy Maison Brunch (Salamanca, Madrid). Hand-coded static site, ES default with EN switch. Nothing here is published to the live site.

## Structure
- `site/` — 11 main pages + 56 bilingual blog articles (`site/blog/`), CSS/JS, assets incl. walkthrough hero video
- `build-blog.py` — regenerates blog articles + index from `blog-i18n/`
- `blog-i18n/` — article translations (EN/ES bodies)
- `design/tokens.css` — design tokens
- `BUILD-PLAN.md`, `BUILD-PROMPT.md` — build brief
- `media-manifest.md` — image inventory
- `templates/patterns-for-helardy.md` — template pattern notes

## Gates before publish
- Opening hours unverified (sources conflict)
- Signature brunch price/contents unverified; drink prices missing
- Cake builder prices are ranges only; per-size/flavour pricing unconfirmed
- Events/classes capacity and prices unconfirmed; B2B item prices unconfirmed
- Booking form sends via WhatsApp; no backend
- Legal text needs owner/legal review
- Headline font not final (Fraunces working default)
