# SciQuest Design Tokens

All values live in [src/index.css](../src/index.css). Edit the tokens there — components reference them via `var(--...)` or Tailwind utilities, so one change updates everywhere.

---

## Typography

Fonts loaded from Google Fonts at the top of [src/index.css:2-3](../src/index.css#L2-L3).

| Role | Font | Weights | CSS variable | Where |
|---|---|---|---|---|
| Body (default) | **Inter** | 400, 500, 600, 700 | `--font-body` | `body { font-family }` |
| Headings (h1–h6) | **Nunito** | 400, 600, 700, 800, 900 | `--font-heading` | Auto-applied to h1–h6 |
| Display / game headings | **Bricolage Grotesque** | 400–800 (opsz 12–96) | `--sq-font-display` | `.sq-level-card__name`, `.sq-state-badge`, etc. |
| Sandbox UI sans | **DM Sans** | 400, 500, 700 (opsz 9–40) | — (used inline) | `.sq-sandbox-shell`, `.sq-preset-btn` |
| Mono (values, kbd, ids) | **JetBrains Mono** | 400, 500 | `--sq-font-mono` | Stats values, keyboard hints |

Fallbacks: `system-ui, sans-serif` for body, `ui-serif, Georgia, serif` for display, `ui-monospace, monospace` for mono.

**To change a font:** update the `@import` URL on [src/index.css:2-3](../src/index.css#L2-L3) and the matching `--font-*` / `--sq-font-*` variable at [src/index.css:157-159](../src/index.css#L157-L159) and [src/index.css:319-320](../src/index.css#L319-L320).

---

## Colors

### Base scene tokens

Defined at [src/index.css:163-177](../src/index.css#L163-L177).

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#fdf6e3` (warm cream) | `#0c0a09` |
| `--ink` | `#292524` | `#f5f5f4` |
| `--ink-soft` | `#57534e` | `#b8b4ad` |
| `--card-surface` | `#ffffff` | `#292524` |
| `--card-edge` | `rgba(28, 25, 23, 0.08)` | `rgba(255, 255, 255, 0.08)` |

### Tailwind theme palettes

Defined at [src/index.css:117-155](../src/index.css#L117-L155). Use as `bg-primary-500`, `text-secondary-600`, `border-accent-300`, etc.

**Primary — Orange**

| 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|
| `#fff7ed` | `#ffedd5` | `#fed7aa` | `#fdba74` | `#fb923c` | `#f97316` | `#ea580c` | `#c2410c` | `#9a3412` | `#7c2d12` | `#431407` |

**Secondary — Teal**

| 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|
| `#f0fdfa` | `#ccfbf1` | `#99f6e4` | `#5eead4` | `#2dd4bf` | `#14b8a6` | `#0d9488` | `#0f766e` | `#115e59` | `#134e4a` | `#042f2e` |

**Accent — Yellow**

| 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|
| `#fefce8` | `#fef9c3` | `#fef08a` | `#fde047` | `#facc15` | `#eab308` | `#ca8a04` | `#a16207` | `#854d0e` | `#713f12` | `#422006` |

### SciQuest sandbox tokens (`--sq-*`)

Defined at [src/index.css:277-321](../src/index.css#L277-L321); dark-mode overrides at [src/index.css:323-349](../src/index.css#L323-L349).

**Cream surfaces & ink**

| Token | Light | Dark |
|---|---|---|
| `--sq-cream-0` | `#fbf5e7` | `#0c0a09` |
| `--sq-cream-1` | `#f6efdc` | `#1c1917` |
| `--sq-cream-2` | `#efe6c8` | `#292524` |
| `--sq-surface` | `#ffffff` | `#292524` |
| `--sq-ink-1` | `#2b2417` | `#ede8dc` |
| `--sq-ink-2` | `#4a4231` | `#c4baa8` |
| `--sq-ink-3` | `#7a6f56` | `#8c8070` |
| `--sq-ink-4` | `#ad9f7e` | `#5c5244` |

**Brand accents**

| Accent | Base | Deep | Soft (light) | Soft (dark) |
|---|---|---|---|---|
| Orange | `#f08a4b` | `#d76d2e` | `#fbd4b6` | `#3d1f0f` |
| Teal | `#2bafa8` | `#1d8580` | `#b8e5e2` | `#0d2824` |
| Yellow | `#f5c84a` | `#d9a824` | `#fbe6a4` | `#3a2e09` |

**State palette** (physics states — canvas and badges only, per [CLAUDE.md](../CLAUDE.md))

| State | Primary | Secondary | Background (light) | Ink (light) | Background (dark) | Ink (dark) |
|---|---|---|---|---|---|---|
| Solid | `#5b7cfa` | `#9b7ede` | `#e9ecff` | `#3b4cb3` | `#1c2147` | `#a0b5ff` |
| Liquid | `#3bafa9` | `#7bc96f` | `#dff3e8` | `#1f7a6d` | `#112a25` | `#5bcfc8` |
| Gas | `#f39c5c` | `#e85d5d` | `#fde3d6` | `#b9442c` | `#3a1a12` | `#f0937a` |

---

## Shape & elevation (sandbox)

| Token | Value |
|---|---|
| `--sq-radius-sm` | `10px` |
| `--sq-radius` | `14px` |
| `--sq-radius-lg` | `22px` |
| `--sq-border` | `1.5px solid rgba(43, 36, 23, 0.1)` |
| `--sq-border-strong` | `1.5px solid rgba(43, 36, 23, 0.18)` |
| `--sq-shadow` | `0 1px 0 rgba(255,255,255,0.7) inset, 0 8px 24px -8px rgba(43,36,23,0.18)` |
| `--sq-shadow-flat` | `0 1px 0 rgba(255,255,255,0.7) inset, 0 2px 0 rgba(43,36,23,0.05)` |

General UI corner radii: **12–16px** on cards, panels, buttons (per [CLAUDE.md](../CLAUDE.md) visual spec).
