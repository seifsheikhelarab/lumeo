---
version: 1
slug: "app-routes-home-tsx"
primary_target: "app/routes/home.tsx"
related_targets: []
---

# Home surface: contact sheet

## Scope and mode

Operate (the product's browse surface: find something and start it). One route,
`/`. Inside the incumbent dark zinc world; the approved decision comp
`.impeccable/mocks/decision/contact-sheet.jpg` is the critique reference, not a
measured comp contract, because an Operate surface builds code-led.

## Audience, job, action

A visitor lands with nothing specific in mind and wants to start a film now, or
hand the choice to a friend in a party. First action: play the featured title.
Second action: switch the feature by picking another frame. Third: start or
join a watch party.

## Constraints

- Real TMDB data only; no invented sections, counts, or claims.
- Keep the existing header, footer, and route contract; no new dependencies.
- Frames are buttons with keyboard support and a visible selected state.
- 44px targets, visible focus, reduced-motion respected.

## Direction contract

THESIS: The homepage is a contact sheet: one frame enlarged and every other
title a frame on the strips beneath it. Picking a frame changes the feature.
It refuses the category default: a hero banner over a grid of equal cards.

OWN-WORLD: zinc-950 ground; film-strip rows with sprocket geometry drawn as
SVG; hairline white/10 frame borders; white primary action; one hand-drawn
white grease-pencil ring marking the select; Outfit throughout; the stills are
the only colour, and selecting a frame is the one authored motion.

STORY: The visitor reads what is popular, sees that one click plays it, can
switch the feature by choosing another frame, and finds Movies and TV in the
header or the closing row. No sign-up, no modal.

FIRST VIEWPORT: title and one explanatory line, then a 16:9 feature frame
carrying backdrop, title, year and rating, Watch now, Watch together; the first
strip of labelled frames begins inside the same screen. Strips scroll on
mobile, sit as four-up rows on desktop.

FORM: code-led build (Operate surface, approved card is the critique reference).
seed: 6c2ab972c75be8b0

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Only the TMDB popular-movies endpoint feeds this page; TV has no home rail.
- No measured plate pipeline ran (code-led); the stills are real TMDB rasters.
