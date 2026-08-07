# Design System

Authority: `tailwind.config.ts` + `app/globals.css` (CSS vars, `hsl(var(--...))` pattern —
standard shadcn/Radix setup). Don't introduce a second token system.

## Components

Radix primitives via shadcn's copy-in pattern (`src/shared/presentation/components/ui/`):
button, dialog, dropdown-menu, tabs, avatar, textarea, skeleton, toast. Add new primitives with
the shadcn CLI (`components.json` is present in this repo, unlike some legacy setups) rather
than hand-rolling one that already has a Radix equivalent.

## New components needed for Phase 1

- **Post card** — used in both timeline feeds and the tag browse screen; one component, not
  two near-duplicates. Cover image, title, excerpt, author byline + avatar, like/comment counts.
- **Markdown editor** — textarea + live preview split (simplest reliable option; a full WYSIWYG
  is not worth the complexity for Phase 1). Autosave indicator lives in its toolbar.
- **Like button** — optimistic toggle, uses the existing button primitive as a base, not a new
  one from scratch.
- **Comment thread item** — one component, recursable exactly one level (parent + inline
  replies), not infinitely recursive — the backend caps replies at one level, the UI shouldn't
  imply otherwise.
- **Follow button** — two visual states (Follow / Following), optimistic.
- **Share sheet** — a `dialog.tsx`-based popover with copy-link + a few social share links.
- **Empty state** — one reusable component (icon + message + optional CTA), used across empty
  feed / no drafts / no comments rather than three bespoke ones.

## Rule

Before building any new UI primitive, check `src/shared/presentation/components/ui/` first —
duplicating a primitive that already exists creates two slightly-different buttons that drift
apart over time.

## Typography & tone

Editorial, readable long-form — the reading experience of a published post is the product's
core value, so body text gets a comfortable measure (max-width ~65ch) and a serif or
high-readability sans for post body copy, distinct from the tighter UI sans used in nav/buttons/
forms. Pick and lock this in the first Foundation UI pass rather than deciding per-screen.
