# Codex asset prompt — Animal Cell: Power the Cell

Two briefs live here:

1. **Level 1's room — SVG, shipped.** Hand-drawn sprite sheets are already in
   `public/games/animal-cell/art/`. A Codex pass may redraw them; keep every
   id, cell size and anchor listed in [the room brief](#level-1-room--svg-sprite-sheets).
2. **The cell view — raster, not yet made.** Everything from the next
   paragraph down to the room brief.

**Raster, matching the plant cell set.** The sibling game `plant-cell` ships
painted PNGs; this game must look like the same artist made it. The game
currently draws plain SVG shapes inline; each PNG below replaces one of them.

Level 2 already uses the plant cell's finished water art
(`public/games/plant-cell/art/animal-cell-*.png`, `water-*.png`) through
[WaterCell.jsx](../../src/games/plant-cell/ui/WaterCell.jsx) — **do not redo
those**; feed `animal-cell-normal.png` in as the style reference for
everything below.

One prompt per image. Generate in the order listed and feed each finished image
back in as the style reference for the next.

## Where each asset is consumed

All in [AnimalCellView.jsx](../../src/games/animal-cell/AnimalCellView.jsx)
(Levels 1 and 3). Final folder: `public/games/animal-cell/art/`.

| File | Replaces |
|---|---|
| `membrane-healthy.png`, `membrane-weak.png` | the membrane + cytoplasm `<path>` — [AnimalCellView.jsx:78](../../src/games/animal-cell/AnimalCellView.jsx#L78) |
| `golgi.png` | the three Golgi arcs — [AnimalCellView.jsx:83](../../src/games/animal-cell/AnimalCellView.jsx#L83) |
| `er-ribosomes.png` | the ER folds + ribosome dots — [AnimalCellView.jsx:89](../../src/games/animal-cell/AnimalCellView.jsx#L89) |
| `nucleus.png` | the nucleus circles — [AnimalCellView.jsx:96](../../src/games/animal-cell/AnimalCellView.jsx#L96) |
| `mitochondrion-idle.png`, `mitochondrion-active.png`, `mitochondrion-damaged.png` | the mitochondrion ellipse + cristae — [AnimalCellView.jsx:100](../../src/games/animal-cell/AnimalCellView.jsx#L100) |
| `lysosome.png`, `lysosome-damaged.png` | the lysosome circles — [AnimalCellView.jsx:108](../../src/games/animal-cell/AnimalCellView.jsx#L108) |
| `particle-glucose.png`, `particle-oxygen.png`, `particle-energy.png`, `particle-co2.png` | the `Stream` `<circle>` — [AnimalCellView.jsx:45](../../src/games/animal-cell/AnimalCellView.jsx#L45). Glucose / oxygen / CO₂ may reuse `public/games/plant-cell/art/particle-*.png`; only **energy** is new. |

**Shared:**

| File | Replaces |
|---|---|
| `src/assets/animalcell.png` (480 × 320, no text) | the placeholder `animalcell.svg` imported in [registry.js](../../src/lib/games/registry.js) — swap the import to the PNG |
| `public/achievements/energy-maker.png`, `balance-keeper.png`, `organelle-doctor.png` (128 × 128) | **temporary copies** of the plant medals `sun-catcher` / `water-keeper` / `cell-medic`. Copy one of those as the template so the frame and ribbon match exactly; change only the centre emblem (mitochondrion + spark, a cell in a water drop, an organelle with a stethoscope). |

---

## Paste from here into Codex

You are generating 2D game art for **SciQuest**, a Grade 7 science web app. The
game is *Animal Cell: Power the Cell*, the sibling of *Plant Cell: Keep the Cell
Alive*. The player feeds an animal cell's mitochondria glucose and oxygen, and
diagnoses which organelle has broken. Match the attached style reference
exactly — same brush, same palette, same light.

### Global rules — apply to every image

- **Format:** PNG, **transparent background**, no backdrop, no shadow, no card,
  no border, **no text or labels**, no watermark. If alpha is impossible, render
  on flat `#FF00FF`.
- **Style:** painted flat-vector hybrid — clean silhouette, one soft interior
  gradient plus one specular highlight, a slightly darker rim instead of a black
  outline. Warm, textbook-friendly. Not photoreal, not 3D, no faces or eyes.
- **Light:** one soft light from the upper left, no cast shadows.
- **Camera:** flat, straight-on, no perspective. Subject centred, ~10% padding,
  long axis horizontal (the game rotates sprites).
- Must read on **both** cream `#FBF5E7` and near-black `#0C0A09`.
- Generate at 1024 × 1024, downscale to the export size given.
- **Budget:** each PNG under 120 KB after export.

### Palette — use these exact colours (taken from the game's code)

| Thing | Hex |
|---|---|
| cell membrane / cytoplasm | `#D76D2E` / `#FDE3CC` |
| nucleus / rim / nucleolus | `#F5D48A` / `#B8860B` / `#D9A824` |
| mitochondrion / rim | `#F08A4B` / `#B4531F` |
| endoplasmic reticulum | `#2BAFA9` |
| Golgi apparatus | `#1D8580` |
| ribosome | `#6F6553` |
| lysosome / rim | `#E9837F` / `#A83A36` |
| glucose / oxygen / energy / carbon dioxide | `#F08A4B` / `#2BAFA9` / `#D9A824` / `#8A8F94` |
| damage / fault | `#D1544F` |

### Organelles — export each at 256 × 256 unless stated

1. **`mitochondrion-idle.png`** — horizontal bean, body `#F08A4B`, `#B4531F` rim,
   pale `#FDE3CC` folded inner membrane (cristae) as a wavy ribbon along its length.
2. **`mitochondrion-active.png`** — same bean, same pose, with a warm `#D9A824`
   energy glow rim and brighter cristae. Nothing else changes.
3. **`mitochondrion-damaged.png`** — same bean desaturated, cristae torn, two
   `#D1544F` fracture lines.
4. **`nucleus.png`** — round nucleus `#F5D48A`, `#B8860B` rim, darker `#D9A824`
   nucleolus off-centre to the upper right, faint pore dots around the rim.
5. **`golgi.png`** — a stack of four curved, flattened `#1D8580` sacs, bowed
   upwards, with two tiny vesicles budding off the right end. Export 256 × 160.
6. **`er-ribosomes.png`** — a vertical folded ribbon of `#2BAFA9` rough ER
   studded with small `#6F6553` ribosome grains along both edges. Export 128 × 256.
7. **`lysosome.png`** — a small round sac `#E9837F`, `#A83A36` rim, a few darker
   specks inside. Export 128 × 128.
8. **`lysosome-damaged.png`** — same sac desaturated, rim split by a `#D1544F` crack.
9. **`particle-energy.png`** — a small four-point spark in `#D9A824` with a soft
   glow. Export 64 × 64.

### Stretchy pieces — the game scales these; keep detail soft

10. **`membrane-healthy.png`** — a wide, slightly irregular rounded animal cell
    outline: `#D76D2E` membrane rim, `#FDE3CC` cytoplasm fill, faint granules.
    **Empty inside** (no organelles — they are drawn on top). Export 640 × 440.
11. **`membrane-weak.png`** — the same shape, cytoplasm faded toward grey-beige
    and the membrane rim thinner and wavier. Same size and outline.

### Store thumbnail

12. **`animalcell.png`** — 480 × 320, no text. One animal cell filling the frame
    on a flat `#FBF5E7` background (the only image with a background): nucleus
    centre-left, three mitochondria, Golgi upper-left, ER and ribosomes right of
    the nucleus, a few lysosomes. Same art as the sprites above.

### Medals — 128 × 128

13–15. **`energy-maker.png`**, **`balance-keeper.png`**, **`organelle-doctor.png`** —
start from the attached existing SciQuest medal (`sun-catcher.png`) and keep its
frame, ribbon and colours identical. Replace only the centre emblem: a
mitochondrion with a spark; a round cell inside a water drop; an organelle with
a stethoscope.

### Rules

- Transparent backgrounds (except the thumbnail), no embedded text or fonts, no
  editor metadata, no extra files.
- Keep every sprite the same size and pose across its idle / active / damaged
  states so the game can cross-fade them.

---

## Level 1 room — SVG sprite sheets

**Shipped as hand-drawn placeholders.** Level 1's outside view is one SVG
scene ([AnimalView.jsx](../../src/games/animal-cell/AnimalView.jsx)) that
references symbols in four sheets with `<use href="/games/animal-cell/art/<sheet>.svg#<id>">`.
Its 320 × 220 viewBox holds the window, dog and bowl; the wall and floor are
drawn in code and bleed past it, and the furniture stands just outside it, so
a wide stage shows more room and a phone held upright crops to the middle.
Redraw freely — but keep every id, cell size and anchor below, because the
code places sprites by those numbers.

### Where each sheet is consumed

| Sheet · ids | Cell (viewBox) | Used at |
|---|---|---|
| `dog.svg` · `dog-active`, `dog-idle`, `dog-tired`, `dog-collapsed` | 220 × 180, paws on y = 172 in **every** pose | the dog `<use>` — [AnimalView.jsx](../../src/games/animal-cell/AnimalView.jsx) (`DOG_CELL`, `DOG`) |
| `bowl.svg` · `bowl-empty`, `bowl-half`, `bowl-full` | 120 × 80, base on y = 76 | the bowl `<use>` (`BOWL`) |
| `particles.svg` · `particle-food` | 32 × 32 | kibble rising from the bowl to the mouth |
| `particles.svg` · `particle-breath` | 32 × 22 | puffs leaving the nose |
| `room.svg` · `window` | 104 × 122, sky + sun inside the glass | placed at x 14, y 16 |
| `room.svg` · `cabinet` | 120 × 190, pin board above, feet on y = 188 | left of the viewBox, shown on wide stages |
| `room.svg` · `desk` | 160 × 170, feet on y = 168 | right of the viewBox, shown on wide stages |

**Anchors:** the particle lanes start at each pose's mouth and nose, in dog-cell
units — active / idle mouth (200, 58), nose (212, 46); tired mouth (192, 102),
nose (207, 93). Move the head and you must update `DOG` in AnimalView.jsx.

### Art direction

Flat vector, cartoon, textbook-friendly — the look of the plant cell game.
One outline colour per object (never black), ~3 units wide in a dog cell,
round joins and caps. Shading is flat: one lighter and one darker tone of the
same colour, no gradients. Sprites must read on both cream `#FBF5E7` and
near-black `#0C0A09` (the room itself is always light).

| Thing | Hex |
|---|---|
| dog, healthy — fur / far legs + ears / chest + muzzle / outline | `#DCA46A` / `#C08550` / `#F6DDB8` / `#86552F` |
| dog, tired + collapsed (grey) — fur / shade / light / outline | `#ABA398` / `#918A7F` / `#EEE5D6` / `#6A635A` |
| eyes + nose / tongue | `#3A2A24` / `#E9837F` |
| bowl — body / lower body / rim / inside / outline | `#2BAFA9` / `#1F938E` / `#4CC6BF` / `#16716C` / `#17736E` |
| kibble — pellet / outline / highlight / mound | `#E07A35` / `#9A4A1C` / `#F7B07A` / `#C9652A` |
| breath puff / outline | `#A9E4E0` / `#2BAFA9` |
| wood — frame / trim / cabinet + desk / doors / outline | `#A0703F` / `#B9875C` / `#C98B4E`, `#D99A5B` / `#E2A868` / `#6E4A2C` |
| sky / sun / sun rays | `#BFE3F7` / `#FFC83D` / `#FFB21F` |
| wall / floor / floor seams (drawn in code) | `#F3E2BF` / `#EAB36B` / `#D99D55` |

### Sheets, not loose files

- One SVG per sheet. Every sprite is a `<symbol id="…" viewBox="…">` using the
  exact cell above. Each sheet also lays its symbols out on a visible grid of
  equal cells with `<use>`, so opening the file shows the whole sheet.
- Every state is its own sprite at the same size and pose anchor — no
  animation in the files; the game hops, swaps and moves them.

### Rules

- SVG only. Transparent background, no text, no embedded rasters or fonts, no
  editor metadata, no `<style>` — inline `fill` / `stroke` attributes only.
- **Flat fills only: no gradients, filters, masks, clip paths or patterns.**
  The game references symbols across files, where those don't render reliably.
- Budget: each sheet under 15 KB.
