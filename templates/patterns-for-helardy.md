# Template patterns for Helardy — Ganache + Brewora

Mined 20 Dec 2026 from Kai's Framer copies via Composio Framer MCP
(Ganache copy wBlqpnA0on8NMX8Mkt7T, Brewora copy fINHGW0r2e3XqNggwMie)
plus live previews. Code extracted to `templates/ganache/code/` (17 .tsx)
and `templates/brewora/code/` (SolidNav.tsx; rest is canvas components).
Build route: hand-coded here, Helardy logo/colours, own photos.
Copy patterns, improvise styling. No template text or images reused.

## Ganache (bakery / custom cakes) — what we take

- Cake builder, one page, no wizard: numbered steps, option cards and
  chips with inline surcharges, defaults pre-selected so the price shows
  at once, sticky receipt-ticket summary with live estimate, date field
  with earliest-date hint per size, then scroll to a pre-filled enquiry
  form. Source: `CakeBuilder.tsx` (24.9 KB). Helardy version: size,
  flavour, finish, date, pickup/delivery, message. Prices from Helardy
  cake range, lead time 2–3 days, delivery 6,90 € / free from 60 €.
- Receipt/ticket motif: hero ticket card, builder summary, teaser card.
  For Helardy it reads as a Parisian café ticket. Mono type, dashed
  leader rows, scalloped torn edge (`Scallop.tsx`).
- Awning-stripe hero with scalloped cream panel and arched photo
  (`Stripes.tsx`, `Scallop.tsx`). Stripes in Helardy purple/lilac.
- Rotating circular stamp badge (`Stamp.tsx`): "Helardy · Maison
  Brunch · Salamanca · Madrid" around the script H.
- Cake book spread (`CakeBook.tsx`): one cake per spread, spec rows,
  prev/pause/next. Use for signature cakes or gelato flavours, click
  driven, no forced auto-turn.
- Occasion index rows: number, big title, description, from-price,
  circle arrow; hover floating photo (`PeekPhoto.tsx`). Use for
  occasions and menu categories. Rows must work without hover.
- Eyebrow pill, slightly rotated; mono meta labels; trust bar;
  stats band; rotated review cards; FAQ split with sticky header.
- Fonts in project: League Gothic, Bagel Fat One, Instrument Sans,
  DM Mono. We take the system (condensed display + chunky accent +
  sans body + mono meta), not the faces. Helardy headline lift stays
  Kai's A/B/C call; mono meta joins either way.
- Skip: two pinned scroll-jacking sequences (Journey, BakeClock) on
  one homepage. Pick at most one, later, if at all.

## Brewora (café) — what we take

- Ticket-stub CTA: label segment plus arrow segment, dashed
  perforation, arrow stub detaches and rotates on hover. Reservar /
  Encargar tarta buttons.
- Receipt combo card: itemised dotted-leader lines, dashed separator,
  big total, rotated saving stamp. Brunch Classic/Signature formule
  card, maths shown.
- Menu system: sticky category pill bar, alternating colour panels,
  50/50 photo/text, dotted price leaders, tag pills. Helardy menu
  sorted by popularity inside categories.
- Manifesto line with inline capsule photos inside the sentence.
- Arched storefront photo, rotated sign sticker, tilted hours card
  with dotted leaders. Visit section.
- Review order-tickets: cream cards, slight rotation, hard offset
  shadow, clip at top, stars, name plus item.
- Crossed marquee ribbons as one section divider, Helardy words.
- Busy-times bars only with real data. No fake chart.
- Fonts in project: Tanker, Familjen Grotesk. Canvas components: 35
  (Drink Switcher, Receipt Row, Review Ticket, Busy Bar, Route
  Ticket, Menu Row, Category Chip...). Code: SolidNav.tsx only.
- Skip: four 100vh signature panels, splash cut-outs everywhere,
  low-contrast ghost type carrying information, lightbox with no
  controls, auto marquee with no pause.

## Helardy merge (improvise)

- Base: Helardy purple #2D0A3F / off-white #FDFAF6 / violet / lilac,
  script logo, real photos, Spanish copy.
- Hero: Ganache awning stripes in purple + scalloped panel + arched
  fame-item photo + receipt ticket with 4,8/808 proof and prices.
- Most-loved: Brewora menu rows or Ganache cards, review order.
- Brunch tiers: Brewora receipt combo cards, Classic vs Signature.
- Cakes: Ganache builder rebuilt in plain JS, Helardy prices/terms,
  enquiry handoff to WhatsApp/form. No fake checkout.
- Events/classes + B2B: Ganache occasion rows, Brewora visit cards.
- Reviews: Brewora order tickets with real Google quotes.
- Visit: Brewora arch + hours card, hours verified first.
- Footer: giant script wordmark, toned down, stamp badge overlap.
