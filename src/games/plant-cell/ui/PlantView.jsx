// The object view — the whole plant in a pot by a window, so the sliders have a
// visible consequence outside the microscope: the beam brightens, water climbs
// the stem, carbon dioxide drifts in, and a starved or dry plant droops.
//
// One responsive SVG scene, like the animal cell game's dog room. The 320 x 220
// viewBox holds the part that must always show (lens, plant, window); the wall
// and floor run far past it and the furniture stands just outside it, so a
// wider stage shows more room and a phone held upright shows more wall and
// floor instead of empty bands. The room pieces and particles are symbols in
// public/games/plant-cell/art/; the plant itself is drawn here from one droop
// number, so it wilts smoothly instead of cross-fading between pictures.

import { CellView } from './CellView';
import { LensCone } from './LensCone';
import { MagnifierLens } from './MagnifierLens';

const ART = '/games/plant-cell/art';
const sprite = (sheet, id) => `${ART}/${sheet}.svg#${id}`;

const VIEW_W = 320;
const VIEW_H = 220;
// How far the wall and floor run past the viewBox on every side.
const BLEED = 2000;
const FLOOR_TOP = 170;
// Furniture stands further back, by the wall.
const FURNITURE_Y = 180;
// Floor seams, spaced wider as the floor comes towards the viewer.
const SEAMS = [176, 184, 194, 207, 222, 240, 262, 288, 320, 360];

const clamp01 = (n) => Math.min(1, Math.max(0, n));

// Blends two #rrggbb colours. Used for the soil darkening as it wets and the
// leaves fading as the plant starves.
function mix(from, to, t) {
  const a = parseInt(from.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const k = clamp01(t);
  const ch = (shift) => {
    const av = (a >> shift) & 255;
    const bv = (b >> shift) & 255;
    return Math.round(av + (bv - av) * k);
  };
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

// The window, on the right-hand wall. Everything inside it is drawn in the
// window-frame symbol's own 104 x 122 units, then placed with this.
const WIN = { x: 228, y: 12, scale: 0.8 };
// The glass opening inside the frame. The sky and the rain fill exactly this
// box so no blue leaks past the frame.
const GLASS = { x: 17, y: 18, w: 70, h: 88 };
// Centre of the top-left pane — where the sun sits and the beam starts.
const SUN = { x: 33, y: 38 };
const SUN_SCENE = { x: WIN.x + SUN.x * WIN.scale, y: WIN.y + SUN.y * WIN.scale };

// Rain drop starts inside the glass; the group slides down and repeats,
// clipped so nothing falls into the room. Three bands 32 apart, which is the
// slide distance, so the panes stay evenly wet through the loop.
const RAIN = [[28, 16], [52, 22], [74, 16], [36, 48], [60, 54], [82, 48], [44, 80], [68, 86], [84, 78]];
// Stars in the night sky behind the moon.
const NIGHT_STARS = [[54, 26], [72, 42], [46, 58], [78, 80], [28, 88], [62, 96]];

// The plant: its stem rises from the soil at PLANT, and every leaf hangs off a
// point part-way up it (`at`, 0 = soil, 1 = tip). `rise` is how far above
// level the leaf points when the plant is healthy.
const PLANT = { x: 184, soil: 146, height: 116 };
const LEAVES = [
  { at: 0.34, side: -1, len: 40, rise: 14 },
  { at: 0.4, side: 1, len: 42, rise: 12 },
  { at: 0.58, side: -1, len: 38, rise: 24 },
  { at: 0.64, side: 1, len: 38, rise: 20 },
  { at: 0.82, side: -1, len: 32, rise: 38 },
  { at: 0.88, side: 1, len: 30, rise: 34 },
  { at: 1, side: -1, len: 20, rise: 62 },
  { at: 1, side: 1, len: 18, rise: 68 },
];
// The leaf the lens's cone points at.
const LENS_LEAF = 2;
// Wilted, every leaf turns this far below level.
const DROOP_DEGREES = 55;

// Salt left on the soil surface when the ground turns salty, from the stem.
const SALT = [[-21, 143.5], [-10, 142.6], [1, 144], [11, 142.8], [21, 143.6], [-15, 145.6], [15, 145.6]];

const LANES = {
  // Straight up the stem.
  sap: [`M ${PLANT.x} ${PLANT.soil} L ${PLANT.x} 52`],
  // Carbon dioxide arriving at the right-hand leaves.
  co2: ['M 330 70 L 214 86', 'M 330 140 L 216 118'],
  // Oxygen leaving the leaves into the room.
  oxygen: ['M 172 66 L 140 4', 'M 200 58 L 236 -4'],
  // Glucose carried from the leaves down the stem to the roots.
  glucose: [`M 172 92 L ${PLANT.x - 2} 112 L ${PLANT.x - 2} ${PLANT.soil + 4}`],
};

// The magnifying lens on the left-hand wall shows one leaf cell live.
const LENS = { x: 72, y: 72, r: 64 };
// Where the lens moves to, and how much it grows, when it is clicked.
const LENS_ZOOM = { x: 160, y: 110, scale: 1.5 };
// The cell's 320 x 220 viewBox drawn at this scale fills the lens, its
// rounded corners just tucked under the rim.
const LENS_CELL_SCALE = 0.38;

function Flow({ id, lanes, count, color, duration, radius, animate, particle }) {
  if (count <= 0) return null;
  return (
    <g aria-hidden="true">
      {lanes.map((d, laneIndex) => (
        <g key={`${id}-${laneIndex}`}>
          <path d={d} fill="none" stroke={color} strokeWidth="1.1" strokeDasharray="3 5" opacity="0.3" />
          {animate && Array.from({ length: count }, (_, i) => (
            <use key={i} href={sprite('particles', particle)} x={-radius} y={-radius} width={radius * 2} height={radius * 2} opacity="0.9">
              <animateMotion path={d} dur={`${duration}s`} begin={`${-(i * duration) / count}s`} repeatCount="indefinite" />
            </use>
          ))}
        </g>
      ))}
    </g>
  );
}

// The stem is one cubic curve from the soil up; its tip flops over sideways
// as the plant droops.
function stemCurve(droop) {
  return [
    [PLANT.x, PLANT.soil],
    [PLANT.x, PLANT.soil - PLANT.height * 0.43],
    [PLANT.x + droop * 6, PLANT.soil - PLANT.height * 0.82],
    [PLANT.x + droop * 20, PLANT.soil - PLANT.height + droop * 22],
  ];
}

// A point on the stem, 0 at the soil to 1 at the tip.
function stemPoint(t, droop) {
  const p = stemCurve(droop);
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((axis) => w.reduce((sum, k, i) => sum + k * p[i][axis], 0));
}

const leafAngle = (leaf, droop) => -leaf.rise + droop * (leaf.rise + DROOP_DEGREES);

function Leaf({ leaf, droop, colors }) {
  const [x, y] = stemPoint(leaf.at, droop);
  const L = leaf.len;
  // Wilting leaves narrow as they lose water.
  const W = L * 0.34 * (1 - droop * 0.3);
  const blade = `M 4 0 C ${4 + L * 0.2} ${-W} ${L * 0.7} ${-W * 0.95} ${L} 0 C ${L * 0.7} ${W * 0.95} ${4 + L * 0.2} ${W} 4 0 Z`;
  const upperHalf = `M 4 0 C ${4 + L * 0.2} ${-W} ${L * 0.7} ${-W * 0.95} ${L} 0 Z`;
  const veins = [0.3, 0.5, 0.7]
    .map((k) => `M ${L * k} 0 L ${L * (k + 0.14)} ${-W * 0.55} M ${L * k} 0 L ${L * (k + 0.14)} ${W * 0.55}`)
    .join(' ');

  return (
    <g
      className="pc-plant-leaf"
      style={{ transform: `translate(${x}px, ${y}px) scale(${leaf.side}, 1) rotate(${leafAngle(leaf, droop)}deg)` }}
    >
      <path d={blade} fill={colors.leaf} stroke={colors.outline} strokeWidth="1.6" strokeLinejoin="round" />
      <path d={upperHalf} fill={colors.light} />
      <path d={`M 0 0 L ${L * 0.95} 0 ${veins}`} fill="none" stroke={colors.vein} strokeWidth="0.9" strokeLinecap="round" />
    </g>
  );
}

export function PlantView({
  // All 0–100, straight off the sliders.
  light = 50,
  water = 50,
  co2 = 50,
  // 0–100 simulation readings.
  soil = 60,
  health = 100,
  turgor = 70,
  // 0–1 photosynthesis rate. Null hides the glucose and oxygen outputs, which
  // only levels 2 and 3 ask for.
  rate = null,
  // 0–1, how hard the leaf cell in the lens is photosynthesising. Level 1
  // shows it there even though it keeps the outputs out of the room.
  cellRate = rate ?? 0,
  // 0–100, how full the lens cell's vacuole is.
  vacuoleFill = 45,
  // 'rain' | 'drought' | 'salty' | null — level 3's surroundings, drawn on the scene.
  weather = null,
  // Level 3's clues, each drawn into the room: curtains closed over the
  // window, night outside it, or a plastic bag tied over the plant.
  curtain = false,
  night = false,
  bag = false,
  reducedMotion = false,
  particleBudget = 2,
  title = 'The whole plant by the window',
}) {
  const lightF = clamp01(light / 100);
  const waterF = clamp01(water / 100);
  const co2F = clamp01(co2 / 100);
  const soilF = clamp01(soil / 100);

  // A plant droops when it is short of water pressure or short of food.
  const vigour = clamp01(Math.min(turgor / 70, health / 70));
  const droop = 1 - vigour;
  const colors = {
    leaf: mix('#5DB04A', '#A9A251', droop),
    light: mix('#7CC765', '#BDB867', droop),
    outline: mix('#2E6B2A', '#6E6A2E', droop),
    vein: mix('#3F8F3A', '#8A8440', droop),
    stem: mix('#4C9A3F', '#8E8A45', droop),
  };
  const [s0, s1, s2, s3] = stemCurve(droop);
  const stem = `M ${s0} C ${s1} ${s2} ${s3}`;

  // The cone points at the middle of one leaf, wherever its droop has taken it.
  const lensLeaf = LEAVES[LENS_LEAF];
  const [leafX, leafY] = stemPoint(lensLeaf.at, droop);
  const leafTurn = (leafAngle(lensLeaf, droop) * Math.PI) / 180;
  const lensTarget = [
    leafX + lensLeaf.side * Math.cos(leafTurn) * lensLeaf.len * 0.55,
    leafY + Math.sin(leafTurn) * lensLeaf.len * 0.55,
  ];

  const sky = night ? '#1f2a44' : mix('#8ea8bd', '#bfe3f7', lightF);
  const sunR = 8 + lightF * 6;

  const animate = !reducedMotion;
  const count = (amount) => Math.min(particleBudget, Math.round(amount * particleBudget));

  const weatherWord = weather === 'rain' ? ' It is raining.'
    : weather === 'drought' ? ' The soil is cracked and dry.'
      : weather === 'salty' ? ' There is salt on the soil.' : '';
  const clueWords = `${curtain ? ' The curtains are closed.' : ''}${night ? ' It is night outside.' : ''}`
    + `${bag ? ' A plastic bag is tied over the plant.' : ''}`;

  const label = `${title}.${weatherWord}${clueWords} Sunlight ${Math.round(light)} percent, water ${Math.round(water)} percent, `
    + `carbon dioxide ${Math.round(co2)} percent. The plant looks ${droop > 0.55 ? 'wilted' : droop > 0.25 ? 'slightly limp' : 'firm and upright'}. `
    + `A lens magnifies one of its leaf cells, photosynthesising at ${Math.round(cellRate * 100)}%.`;

  const PX = PLANT.x;

  return (
    <svg
      className="pc-cell pc-plant"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="group"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <title>{label}</title>
      <defs>
        <radialGradient id="pc-room-light" cx={SUN_SCENE.x} cy="60" r="200" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF7DE" />
          <stop offset="1" stopColor="#FFF7DE" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pc-beam" x1={SUN_SCENE.x} y1={SUN_SCENE.y} x2="170" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF3C4" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
        </linearGradient>
        <clipPath id="pc-plant-glass">
          <rect x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} />
        </clipPath>
      </defs>

      <g aria-hidden="true">
        <rect x={-BLEED} y={-BLEED} width={VIEW_W + BLEED * 2} height={BLEED + FLOOR_TOP} fill="#F3E2BF" />
        <rect x={-BLEED} y={-BLEED} width={VIEW_W + BLEED * 2} height={BLEED + FLOOR_TOP} fill="url(#pc-room-light)" opacity={night ? 0.2 : 0.4 + lightF * 0.6} />
        <rect x={-BLEED} y={FLOOR_TOP - 5} width={VIEW_W + BLEED * 2} height="5" fill="#E8D0A2" />
        <rect x={-BLEED} y={FLOOR_TOP} width={VIEW_W + BLEED * 2} height={BLEED} fill="#EAB36B" />
        <path
          d={SEAMS.map((y) => `M ${-BLEED} ${y} H ${VIEW_W + BLEED}`).join(' ')}
          stroke="#D99D55"
          strokeWidth="1"
          opacity="0.7"
        />
        <path d={`M ${-BLEED} ${FLOOR_TOP} H ${VIEW_W + BLEED}`} stroke="#C99050" strokeWidth="1.5" />
        {/* Sunlight from the window falling across the floor. */}
        {!night && !curtain && (
          <path d="M 236 171 L 300 171 L 250 400 L 140 400 Z" fill="#FFF7DE" opacity={0.15 + lightF * 0.35} />
        )}

        <use href={sprite('room', 'cabinet')} x="-104" y={FURNITURE_Y - 188 * 0.72} width={120 * 0.72} height={190 * 0.72} />
        <use href={sprite('room', 'workbench')} x="334" y={FURNITURE_Y - 168 * 0.8} width={160 * 0.8} height={170 * 0.8} />

        {/* Window — the light source the sunlight slider controls. */}
        <g transform={`translate(${WIN.x} ${WIN.y}) scale(${WIN.scale})`}>
          <rect x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} fill={sky} />
          {night ? (
            <g>
              {/* A crescent: the moon with a sky-coloured disc bitten out of it. */}
              <circle cx={SUN.x} cy={SUN.y} r="9" fill="#f3ecd2" />
              <circle cx={SUN.x + 4} cy={SUN.y - 3} r="8" fill={sky} />
              {NIGHT_STARS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" fill="#f3ecd2" />)}
            </g>
          ) : (
            <g opacity={0.25 + lightF * 0.75}>
              <g stroke="#FFB21F" strokeWidth="2.2" strokeLinecap="round">
                {Array.from({ length: 8 }, (_, i) => {
                  const a = (i * Math.PI) / 4;
                  return (
                    <path
                      key={i}
                      d={`M ${SUN.x + Math.cos(a) * (sunR + 2)} ${SUN.y + Math.sin(a) * (sunR + 2)} L ${SUN.x + Math.cos(a) * (sunR + 5)} ${SUN.y + Math.sin(a) * (sunR + 5)}`}
                    />
                  );
                })}
              </g>
              <circle cx={SUN.x} cy={SUN.y} r={sunR} fill="#FFC83D" stroke="#F2A515" strokeWidth="1.5" />
              <circle cx={SUN.x - sunR * 0.3} cy={SUN.y - sunR * 0.3} r={sunR * 0.32} fill="#FFE59A" />
            </g>
          )}
          {weather === 'rain' && (
            <g clipPath="url(#pc-plant-glass)">
              <g>
                {RAIN.map(([x, y]) => (
                  <path key={`${x}-${y}`} d={`M ${x} ${y} l -5 13`} stroke="#5aa9e6" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
                ))}
                {animate && (
                  <animateTransform attributeName="transform" type="translate" from="0 0" to="-12 32" dur="0.85s" repeatCount="indefinite" />
                )}
              </g>
            </g>
          )}
          <use href={sprite('room', 'window-frame')} x="0" y="0" width="104" height="122" />
          {curtain && (
            <g>
              <rect x="2" y="2" width="100" height="3" rx="1.5" fill="#6b4a2b" />
              <path d="M 6 4 L 52 4 L 52 118 C 40 120 18 120 6 118 Z" fill="#b5523b" />
              <path d="M 52 4 L 98 4 L 98 118 C 86 120 64 120 52 118 Z" fill="#a8472f" />
              <g stroke="#8a3524" strokeWidth="1" opacity="0.6">
                <path d="M 18 6 L 17 117 M 30 6 L 30 118 M 42 6 L 43 117" />
                <path d="M 64 6 L 63 117 M 76 6 L 76 118 M 88 6 L 89 117" />
              </g>
            </g>
          )}
        </g>

        {/* The beam itself — brightness is the sunlight reading. A wedge from
            the sun's pane down across the leaves, fading as it spreads. */}
        <path
          d={`M ${SUN_SCENE.x} ${SUN_SCENE.y} L 146 64 L 200 204 Z`}
          fill="url(#pc-beam)"
          opacity={curtain || night ? 0 : 0.15 + lightF * 0.7}
        />

        <LensCone lens={LENS} target={lensTarget} />

        {/* Pot, back half: body, rim, the dark opening and the soil. Wet soil
            is darker — that is the water reading. */}
        <ellipse cx={PX} cy="204" rx="34" ry="3.5" fill="#6E4A2C" opacity="0.18" />
        <path d={`M ${PX - 35} 154 L ${PX + 35} 154 L ${PX + 27} 202 Q ${PX} 206 ${PX - 27} 202 Z`} fill="#D9773F" stroke="#8A4216" strokeWidth="2" strokeLinejoin="round" />
        <path d={`M ${PX - 27} 158 L ${PX - 15} 158 L ${PX - 11} 198 L ${PX - 21} 198 Z`} fill="#E8925A" opacity="0.7" />
        <rect x={PX - 40} y="141" width="80" height="13" rx="4" fill="#C8693A" stroke="#8A4216" strokeWidth="2" />
        <ellipse cx={PX} cy="144.5" rx="35" ry="4" fill="#6B3A1E" />
        <ellipse cx={PX} cy="145.2" rx="33" ry="3.2" fill={mix('#C49A6C', '#5E4128', soilF)} />
        {weather === 'drought' && (
          <path
            d={`M ${PX - 18} 143.4 l 2 2.6 M ${PX} 143 l -2 3 M ${PX + 16} 143.4 l 3 2.4`}
            stroke="#8a6a3f" strokeWidth="1.1" strokeLinecap="round" opacity="0.85"
          />
        )}
        {weather === 'salty' && (
          <g fill="#ffffff" opacity="0.9">
            {SALT.map(([dx, y]) => <circle key={`${dx}-${y}`} cx={PX + dx} cy={y} r="1.1" />)}
          </g>
        )}

        {/* The plant: stem, then every leaf on it. */}
        <path d={stem} fill="none" stroke={colors.outline} strokeWidth="5" strokeLinecap="round" />
        <path d={stem} fill="none" stroke={colors.stem} strokeWidth="3" strokeLinecap="round" />
        {LEAVES.map((leaf, i) => <Leaf key={i} leaf={leaf} droop={droop} colors={colors} />)}

        {/* Pot, front lip — drawn over the stem so the plant sits inside the pot. */}
        <rect x={PX - 40} y="147" width="80" height="7" rx="3" fill="#C8693A" stroke="#8A4216" strokeWidth="2" />
        <path d={`M ${PX - 36} 149.5 L ${PX + 30} 149.5`} stroke="#E8925A" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />

        {bag && (
          <g transform={`translate(${PX - 205} 0)`}>
            <path
              d="M 166 150 C 146 104 152 24 205 18 C 258 24 264 104 244 150 Z"
              fill="#dcebf5"
              fillOpacity="0.3"
              stroke="#8ca0af"
              strokeWidth="1.4"
            />
            <path d="M 176 120 C 168 92 172 52 190 36" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            {/* The tie, cinched round the pot rim. */}
            <path d="M 166 150 C 186 156 224 156 244 150" fill="none" stroke="#8ca0af" strokeWidth="2.4" />
            <path d="M 205 154 l -5 7 M 205 154 l 5 7" stroke="#8ca0af" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}
      </g>

      <Flow
        id="sap" lanes={LANES.sap} count={count(waterF * clamp01(soil / 25))} color="#5aa9e6"
        duration={2.4} radius={7} animate={animate} particle="particle-water"
      />
      <Flow
        id="co2" lanes={LANES.co2} count={count(co2F)} color="#9aa0a6"
        duration={2.6} radius={8} animate={animate} particle="particle-co2"
      />
      {/* Even a slow rate keeps one particle moving, so "slower" never looks like "stopped". */}
      {rate !== null && (
        <>
          <Flow
            id="oxygen" lanes={LANES.oxygen} count={rate > 0 ? Math.max(1, count(rate)) : 0} color="#1d8580"
            duration={2.8} radius={7} animate={animate} particle="particle-oxygen"
          />
          <Flow
            id="glucose" lanes={LANES.glucose} count={rate > 0 ? Math.max(1, count(rate)) : 0} color="#d76d2e"
            duration={2.6} radius={7} animate={animate} particle="particle-glucose"
          />
        </>
      )}

      <MagnifierLens
        lens={LENS}
        zoom={LENS_ZOOM}
        cellScale={LENS_CELL_SCALE}
        bleed={BLEED}
        viewW={VIEW_W}
        viewH={VIEW_H}
        label="Zoom in on the leaf cell"
        reducedMotion={reducedMotion}
        renderCell={(placement) => (
          <CellView
            vacuoleFill={vacuoleFill}
            photosynthesis={{ light, water, co2, rate: cellRate }}
            reducedMotion={reducedMotion}
            particleBudget={particleBudget}
            title="One of the plant's leaf cells, magnified"
            className={undefined}
            {...placement}
          />
        )}
      />
    </svg>
  );
}
