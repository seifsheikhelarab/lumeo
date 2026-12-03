---
version: 1
slug: "app-routes-movies-movies-id-watch-tsx"
primary_target: "app/routes/movies/movies.$id.watch.tsx"
related_targets: ["app/routes/tv/tv.$id.season.$season.episode.$episode.tsx"]
---

# Watch surfaces: movie and TV episode

## Scope and mode

Operate. Two routes share one composition: `/movies/:id/watch` and
`/tv/:id/season/:season/episode/:episode`. Restyle inside the incumbent dark
zinc identity; no world replacement.

## Audience, job, action

Someone arrives from a title or show page to start watching immediately, on
desktop and mobile in equal measure. First action: play. Recovery action:
switch server. Social action: start a watch party. Success: source and party
are reachable without scrolling, and the frame is as large as the window allows.

## Constraints

- Cross-origin iframe: no custom overlay controls over the video itself.
- Keep ServerDropdown, EpisodeDropdown, prev/next, party links, back navigation.
- No new data sources; loaders may return fields they already fetch.
- Touch targets at least 44px; visible keyboard focus; respect reduced motion.

## Direction contract

THESIS: A screening room, not an article about a film: one shell holds the
source switch, the party action and the frame, with every control above the
video, refusing the category default where the iframe fills the content column
and its controls fall under the fold.

OWN-WORLD: zinc-950 ground; zinc-900/70 chrome with a white/10 hairline and a
deep offset shadow; white primary action; Outfit at UI sizes; 1.5-2px stroke
icons. No accent hue, no gradients, no glass.

STORY: The viewer sees what is playing and which source is live, can switch the
source, start a party, or move to another episode without scrolling, then
returns to the title through the back chevron in the same chrome.

FIRST VIEWPORT: 80rem column, shell width capped by `(100dvh - 11rem) * 16 / 9`
so the 16:9 frame fills the window height without pushing the player's own
control bar under the fold: 1032x580 at 1503x755, 1109x624 at 1280x800, and the
full 1280x720 once the window is 900px tall. The back affordance lives inside
the chrome (44px chevron, left of the title) so no separate breadcrumb row
spends height. Chrome row: back, title and meta left; source plus party right;
episode prev/picker/next join the same chrome. On mobile the chrome wraps to
rows, always above the frame.

FORM: extension of the incumbent player composition; no structure roll (the
world is settled). seed: none (pinned) — pinned by "layout + restyle these
pages, same dark identity".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Playback itself could not be verified: the provider iframe stays blank in the
  headless capture harness, so only the app-owned chrome is visually checked.
- Deliberate trade: at short windows the frame is height-capped, so wide short
  monitors keep side gutters instead of hiding the player's control bar.
- A DESIGN.md for the wider product is not written by this run (ordinary
  extension), only the two routes change.
