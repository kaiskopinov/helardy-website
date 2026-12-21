# Helardy WEB — build plan

Decided 20 Dec 2026: hand-coded here, not Framer. Ganache + Brewora
patterns, Helardy logo/colours/photos, Spanish copy. Logo and colours
stay. Headline type lifts (A Fraunces / B Playfair / C Cormorant —
Kai pick pending, Fraunces is working default only).

## Stack

- Plain HTML/CSS/JS, one folder: `site/`. No framework, no build step.
- Template code imported, not imitated (Kai, 20 Dec 2026): extracted
  Ganache/Brewora code components ported faithfully into
  `components.css` + `components.js`, each block citing its source
  file. Brand tokens, Spanish copy and Helardy photos swap in.
  No template text or images remain.
- Shared `style.css` + `main.js`. Design tokens in CSS variables
  (purple #2D0A3F, off-white #FDFAF6, violet #4A1A6B, lilac #D4B3E8).
- Photos from `media-manifest.md` (69 deduped, verified URLs first).
  Logo: real SVG. Never retype the logo.
- Mobile first. Sticky Reservar button on phones.
- Every page: title, meta description, OG tags, LocalBusiness schema
  where it fits. FAQ content written for search and AI answers.

## Shared components (build once, reuse)

1. Announcement bar (purple).
2. Header: nav left, script logo centre, Reservar button right.
   Solid background on scroll (Brewora SolidNav pattern).
3. Ticket-stub CTA button (Brewora): label + arrow stub, dashed cut.
4. Receipt card (Brewora/Ganache): dotted leaders, dashed separator,
   big total, rotated stamp.
5. Stamp badge (Ganache): rotating circular text.
6. Review ticket (Brewora): cream card, clip, stars, name + item.
7. Occasion row (Ganache): number, title, text, from-price, arrow.
8. FAQ item (both): split layout, sticky header.
9. Footer: giant script wordmark toned down, nav, contact, stamp.

## Pages, in build order

### 1. Homepage (`index.html`) — build first, full design proof
- Hero: purple awning stripes, scalloped panel, arched fame photo,
  receipt ticket with 4,8 stars / 808 reviews and key prices.
  Headline + Reservar / Ver la carta.
- Trust bar: rating, Salamanca, obrador propio, brunch 7 días.
- Most-loved grid in review order: gelato, pistachio croissant,
  croissant, tarts, Eggs Benedict. Prices on cards.
- Brunch formules: Classic 19,90 € vs Signature 27,90 € receipt cards.
- Four doors: tartas a medida, eventos y clases, gelato en casa, B2B.
- Manifesto line with inline capsule photos.
- Reviews: order tickets, real Google quotes.
- Visit: arched facade photo, tilted hours card, map link, WhatsApp.
  Hours publish only after verification.
- FAQ + footer.

### 2. Menu (`carta.html`)
- Sticky category pill bar. Categories: brunch, croasts y huevos,
  dulce, café y bebidas, gelato.
- Items sorted by popularity inside each category. Dotted price
  leaders, tag pills (famoso, de la casa).
- Alternating purple/off-white panels, photo per category.

### 3. Cakes (`tartas.html`) + builder
- Collection cards: clásicas, boda, cumpleaños, empresa, comuniones,
  roscón. Real photos first; AI images flagged, replaced where possible.
- Builder (Ganache pattern, plain JS): tamaño, sabor, acabado, fecha,
  recogida/entrega, mensaje. Defaults pre-selected, live estimate in
  sticky receipt, earliest date = today + 2–3 days, delivery 6,90 €
  free from 60 €. Ends in enquiry (WhatsApp/form), no fake checkout.
- Price structure needs Kai/owner confirmation before surcharges print.

### 4. Events and classes (`eventos.html`)
- Occasion rows: cumpleaños, empresa, clases de pastelería, privados.
- Capacity and prices print only when confirmed. Enquiry CTA.

### 5. B2B (`hosteleria.html`)
- Gelato tubs/cups and pastry supply. 100 € minimum, Mon–Fri delivery,
  24–48h lead. Catalogue PDFs linked. Enquiry CTA.

### 6. Visit / contact (`visitanos.html`) + booking route
- Address, hours (verified), phone, WhatsApp, map, FAQ.
- Booking: link to current route until owner confirms a new one.

## Copy rules

- Spanish first. Ritual, obrador, maison, hecho a mano, sin prisas.
- Proof and prices visible early. No invented claims, hours, or prices.
- Every number traceable to inventory, manifest, or owner confirmation.

## Unknowns that gate publish (not build)

- Headline font A/B/C (Kai).
- Opening hours (sources conflict).
- Signature brunch contents and 27,90 € price.
- Cake builder price structure per size/flavour/finish.
- Events/classes capacity and prices.
- B2B item prices.
- Booking route and who receives enquiries.

## QA before Kai review

- Phone width and desktop width screenshots per page.
- All image URLs load; no duplicate image on a page.
- Links, buttons, builder maths, date rule, sticky bar.
- Contrast on purple and lilac. Alt text on photos.

## Order of work

0. Delivery form (Kai, 20 Dec 2026): Space preview plus code files.
   Code files stay source of truth. Space mirrors the build for
   in-Muse review, created from the finished homepage so both
   copies match. Space updates follow file updates.
1. Homepage full build → Kai review → design locked.
2. Menu, cakes + builder, events, B2B, visit in parallel lanes.
3. QA pass, then hosting decision with Kai. Nothing publishes to the
   live site without Kai saying so.
