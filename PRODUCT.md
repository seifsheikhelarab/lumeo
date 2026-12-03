# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People who want to watch a movie or an episode immediately in a browser, on desktop and on mobile about equally (confirmed), with no account and no install. A secondary use is watching the same title together in a shared room; how often that happens versus solo viewing is unconfirmed.

## Product Purpose

Lumeo lets someone find a film or show from a TMDB catalog and start streaming it in a few clicks, choosing between many interchangeable embed providers. Watching together happens inside the same product through a room that synchronizes playback across participants.

## Positioning

The catalog is ordinary; the differentiator is the number of interchangeable streaming servers behind one player, plus a watch-party room that syncs playback, rather than a single hard-coded source.

## Operating Context

- Viewing happens in a browser at 16:9, usually a dark room, frequently entering fullscreen (inferred from the interface and player-first pages).
- The player is a cross-origin iframe that the app does not control: its own controls, volume, subtitles and fullscreen live inside the provider's frame.
- Choosing a different server is a normal recovery action when one source is slow, ad-heavy or fails.
- The project carries an educational/disclaimer framing in the site footer and legal text.

## Capabilities and Constraints

- TMDB API supplies titles, posters, seasons and episodes (`VITE_TMDB_TOKEN`).
- Playback is delegated to external embed providers; the app only builds URLs. 19 providers are registered, and their `postMessage` APIs differ per provider.
- Watch together is realtime via Ably, with rooms carrying participants, chat and playback state.
- Styling is Tailwind utility classes only, dark by default; motion is bound through `cuelume` and existing CSS keyframes.
- No test framework is configured (per AGENTS.md); verification is typecheck plus visual inspection.
- Existing watch pages must keep every current action: server choice, watch together, prev/next episode, season/episode picker, back navigation.

## Brand Commitments

- Name "Lumeo"; near-black (`zinc-950`) ground with white primary actions; Outfit as the single typeface; restrained, content-first interface with quiet motion. These are binding for the reworked pages (confirmed: keep the same dark identity).

## Evidence on Hand

- Live TMDB data and real provider embed URLs; no testimonials, usage metrics, press or benchmark claims exist, and none may be invented.
- The site footer already states the educational-use and content-attribution position.

## Product Principles

1. The player is the product; everything else is in service of getting it on screen and keeping it running.
2. A control the viewer needs mid-session must be reachable without hunting, scrolling or leaving the page.
3. Server switching is a first-class, always-visible recovery action, not a settings-page detail.
4. Watching together is one click from watching alone, not a separate product area.
5. Silence is a feature: no autoplaying chrome, no motion that competes with the video.

## Accessibility & Inclusion

- Touch targets of at least 44px on the actions people use while watching.
- Respect `prefers-reduced-motion` (existing tilt/motion code already does).
- Keyboard focus must remain visible on all controls around the player.
