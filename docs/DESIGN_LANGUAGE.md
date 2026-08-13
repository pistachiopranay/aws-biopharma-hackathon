# Design language

Sampled pixel-by-pixel from a Convoke screenshot (2026-08-13) so the demo reads as
one product family. Tokens live in `app/src/App.css` under `@theme`.

## Palette

| Token | Hex | Where it came from |
|---|---|---|
| `ink-950` | `#131E16` | top nav bar |
| `ink-800` | `#364039` | active tab pill |
| `brand-900` | `#163A2B` | primary button ("Connect with MCP") |
| `brand-600` / `400` / `200` / `100` | `#2F6B47` / `#97BBA4` / `#BFD5C6` / `#DCE8E0` | stage-bar segments, light → dark |
| `surface` | `#FCFCFC` | page and toolbar background |
| `rail` | `#EFEFEF` | table header, empty stage segment |
| `hairline` | `#E4E4E4` | row and section dividers |

## Rules

- **Flat.** No shadows, no gradients, no rounded cards in the data surfaces. Structure
  comes from hairlines and one grey header rail.
- **Pills carry attributes.** Every attribute is a `rounded-full`, white, hairline-bordered
  pill with a small coloured leading icon. Never a coloured fill.
- **Progress is discrete.** Stage and coverage both render as fixed-width segments that
  darken as they fill, with the label underneath — never a percentage.
- **Chrome is quiet.** Toolbar controls are icon + label + chevron with no fill until
  hover. Exactly one filled button per screen, in `brand-900`.
- **Dense.** 13–14px text, `py-3` rows, generous horizontal padding at `px-6`.

Icons are inline SVG paths in `app/src/shared/components/Icon.tsx` — no icon dependency.
