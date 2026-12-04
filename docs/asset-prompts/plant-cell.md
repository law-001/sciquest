# Codex asset prompt — Plant Cell: Keep the Cell Alive

**All vector, all shipped as hand-drawn placeholders.** Every picture in the
game is SVG: two sprite sheets in `public/games/plant-cell/art/` plus shapes
drawn in code (the plant, pot, soil, sun, beam, the cell and the water cells),
because those bend with the simulation — the plant droops by a number, the
vacuole grows, the soil darkens. Redraw the sheets freely, but keep every id,
cell size and anchor below: the code places sprites by those numbers.

The room view ([PlantView.jsx](../../src/games/plant-cell/ui/PlantView.jsx)) is
one responsive SVG scene. Its 320 × 220 viewBox holds the magnifying lens
(left), the plant (middle) and the window (right); the wall and floor are drawn
in code and bleed far past it, and the furniture stands just outside it, so a
wide stage shows more room and a phone held upright shows more wall and floor.

## Where each asset is consumed

| Sheet · ids | Cell (viewBox) | Used at |
|---|---|---|
| `room.svg` · `window-frame` | 104 × 122. **Glass left empty** (x 17–87, y 18–106): the game paints sky, sun, moon, stars, rain and curtains in that box | the window group in PlantView (`WIN`, `GLASS`) |
| `room.svg` · `cabinet` | 120 × 190, pin board above, feet on y = 188 | left of the viewBox, shown on wide stages |
| `room.svg` · `workbench` | 160 × 170, feet on y = 168 | right of the viewBox, shown on wide stages |
| `particles.svg` · `particle-sunlight`, `particle-water`, `particle-co2`, `particle-glucose`, `particle-oxygen` | 32 × 32 each, drawn centred | the `Flow` lanes in PlantView and the `Stream` lanes in [CellView.jsx](../../src/games/plant-cell/ui/CellView.jsx) |

Drawn in code — redraw these in the JSX, not as files:

| Thing | Where |
|---|---|
| The plant (stem + 8 leaves, one droop number bends and fades them) | `LEAVES`, `stemCurve`, `Leaf` in PlantView |
| Pot, soil (dry → wet colour), drought cracks, salt, plastic bag | the pot block in PlantView |
| Sun, moon, stars, rain, curtains, sunbeam, wall glow | the window group and beam in PlantView |
| The plant cell (wall, membrane, vacuole, nucleus, chloroplasts, mitochondria, ribosomes) | CellView, positions from [organelles.js](../../src/games/plant-cell/data/organelles.js) so the Level 3 hotspots line up |
| Level 2's water cells (plant + animal, burst) | [WaterCell.jsx](../../src/games/plant-cell/ui/WaterCell.jsx) |
| The magnifying lens and its cone | [MagnifierLens.jsx](../../src/games/plant-cell/ui/MagnifierLens.jsx), [LensCone.jsx](../../src/games/plant-cell/ui/LensCone.jsx) — shared with the animal cell game |

## Art direction

Flat vector, cartoon, textbook-friendly — the same look as the animal cell
game's dog room. One outline colour per object (never black), ~2 units wide at
the sheet's own scale, round joins and caps. Shading is flat: one lighter and
one darker tone of the same colour. Sprites must read on both cream `#FBF5E7`
and near-black `#0C0A09` (the room itself is always light).

| Thing | Hex |
|---|---|
| wood — frame / trim / cabinet + bench / doors / outline | `#A0703F` / `#B9875C` / `#C98B4E`, `#D99A5B` / `#E2A868` / `#6E4A2C` |
| wall / floor / floor seams (drawn in code) | `#F3E2BF` / `#EAB36B` / `#D99D55` |
| leaf healthy — fill / light half / outline / veins | `#5DB04A` / `#7CC765` / `#2E6B2A` / `#3F8F3A` |
| leaf wilted (the code blends towards these) | `#A9A251` / `#BDB867` / `#6E6A2E` / `#8A8440` |
| pot — body / rim / highlight / outline / inside | `#D9773F` / `#C8693A` / `#E8925A` / `#8A4216` / `#6B3A1E` |
| soil dry → wet | `#C49A6C` → `#5E4128` |
| sky dim → bright / sun / rays | `#8EA8BD` → `#BFE3F7` / `#FFC83D` / `#FFB21F` |
| cell wall / membrane / cytoplasm | `#8DB255` + `#4E7A2C` / `#2E7D64` / `#DCEEDC` |
| vacuole / nucleus / chloroplast / mitochondrion | `#B5DEF5` + `#5AAEE6` / `#C7A6EC` + `#7E4CB8` / `#8FD16A` + `#3F8F3A` / `#F08A4B` + `#B4531F` |
| particles — sunlight / water / CO₂ / glucose / oxygen | `#FFD34D` / `#5AA9E6` / `#6F757B` + `#D5D9DD` / `#F08A4B` / `#3BAFA9` |
| lens rim / focus rim | `#17736E` / `#D76D2E` |

## Sheets, not loose files

- One SVG per sheet. Every sprite is a `<symbol id="…" viewBox="…">` using the
  exact cell above. Each sheet also lays its symbols out on a visible grid of
  equal cells with `<use>`, so opening the file shows the whole sheet.
- Every state is its own sprite at the same size and anchor — no animation in
  the files; the game moves, fades and swaps them.

## Registry thumbnail

`src/assets/plantcell.svg`, 480 × 320, no text: the potted plant by the window
with a magnifying lens showing one green cell. (The card currently imports
`plantcell.png`, which the Week 13 lesson also uses — switch the import in
[registry.js](../../src/lib/games/registry.js) when the SVG lands.)

## Achievement medals

`sun-catcher`, `water-keeper`, `cell-medic` — 128 × 128 in
`public/achievements/`. If redrawn, copy an existing medal there as the
template so the frame and ribbon match the rest; replace only the centre
emblem (a leaf with a sun, a water drop in a cell, a cell with a plaster).

## Rules

- SVG only. Transparent background, no text, no embedded rasters or fonts, no
  editor metadata, no `<style>` — inline `fill` / `stroke` attributes only.
- **Flat fills only in the sheets: no gradients, filters, masks, clip paths or
  patterns.** The game references symbols across files, where those don't
  render reliably. (The code-drawn beam and wall glow use gradients; that is
  fine because they live in the page's own SVG.)
- Budget: each sheet under 15 KB.
