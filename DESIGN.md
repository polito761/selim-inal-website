# Design System — Selim Inal Creator-Hub

Adapted from `awesome-design-md` (`linear.app` preset): near-black canvas, crisp charcoal panels, hairline borders, tight editorial typography, and a single restrained lavender-blue accent.

## Color Tokens

- **Canvas**: `#010102` (deepest background)
- **Surface 1**: `#0f1011` (cards, panels, accordions, inputs)
- **Surface 2**: `#141516` (hover/elevated states)
- **Surface 3**: `#18191a` (active/nested chips & tabs)
- **Hairline**: `#23252a` (default 1px structural borders)
- **Hairline Strong**: `#34343a` (hover & active borders)
- **Primary Accent**: `#5e6ad2` (buttons, focus rings, brand mark, highlights)
- **Primary Hover**: `#7480e4`
- **Primary Ink (on dark)**: `#94a0f5` / `#d0d6e0`
- **Ink**: `#f7f8f8` (primary headings & body)
- **Ink Muted**: `#d0d6e0` (secondary copy)
- **Ink Subtle**: `#8a8f98` (labels, eyebrows, metadata)
- **Semantic Live/Success**: `#27a644` (Wikipedia RPG live indicator)

## Typography

- **Display / Headings**: `Space Grotesk` (tight negative tracking `-0.03em` to `-0.04em`, weights `500–700`)
- **Body / UI**: `Plus Jakarta Sans` (`16px` base, clean `1.55–1.68` line-height)
- **Editorial Accent**: `Instrument Serif` (italic slogan nuance)
- **Mono / Metadata**: `JetBrains Mono` (indices, status codes, counters)

## Radius & Elevation

- **Tight, technical radii**: `6px` (`--radius-sm`), `8px` (`--radius-md`), `12px` (`--radius-lg`), `16px` (`--radius-xl`), `9999px` (pills/tabs)
- **No heavy neon glows**: depth comes from `#010102` → `#0f1011` → `#141516` tonal separation and crisp `1px` `#23252a` / `#34343a` hairline borders.
- **Motion**: subtle `180ms–280ms` cubic-bezier transitions; respects `prefers-reduced-motion`.

## Content Policy

Design updates only modify visual styling (`styles.css` + `DESIGN.md`). All content, texts, links, DE/EN switching, private area, Wikipedia RPG, social channels, contact form, and legal pages remain untouched.
