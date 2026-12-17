---
name: theme-safe-ui
description: Use for any UI work in Xenia Sprint. Every screen must look right in light, dark and black themes.
---

# Light, dark and black themes

The theme is set on `html[data-theme]` ("dark", "black", otherwise light). Colours come from CSS variables: `--color-paper`, `--color-snow`, `--color-ink`, `--color-muted`, `--color-line`, `--surface`.

- Never use fixed greys or whites in components: no `bg-neutral-*`, `text-neutral-*`, `bg-white`, `#fff` or `#000` for surfaces or text. Use `bg-paper`, `bg-snow`, `bg-line`, `text-ink`, `text-muted`, `border-line`.
- In `globals.css`, use `background: var(--color-paper)` instead of `#fff`. A white surface with default (light) text in dark mode is the usual bug.
- Over video, photos and gradients, white text on a dark scrim is fine because it does not depend on the theme.
- Before pushing, open the changed screen in light, dark and black and check text, cards, inputs, dropdowns and sheets.
