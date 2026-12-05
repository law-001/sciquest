import {
  CHLOROPLAST_SPOTS,
  MITOCHONDRIA_SPOTS,
  NUCLEUS,
  ORGANELLES,
  RIBOSOME_SPOTS,
  VACUOLE,
} from '../data/organelles';

// The one plant cell every level draws. It takes plain numbers and renders the
// cell in that state — it holds no simulation of its own.
//
// Coordinates all live in the 320 x 220 viewBox and the organelles are drawn
// straight from data/organelles.js, so the art and the Level 3 hotspots always
// sit on the same spot.

const VIEW_W = 320;
const VIEW_H = 220;

// Routes the moving particles follow. Each lane starts outside the cell and
// ends at an organelle (or the other way around, for what the cell releases).
const LANES = {
  light: ['M 160 -14 L 132 26', 'M 250 -14 L 214 26', 'M 74 -12 L 62 40'],
  water: ['M -14 200 L 60 190 L 146 188', 'M -14 150 L 40 168 L 60 178'],
  co2: ['M 334 60 L 292 66 L 278 68', 'M 334 176 L 292 170 L 274 168'],
  glucose: ['M 132 40 L 150 78 L 160 104', 'M 268 158 L 214 132 L 178 116'],
  oxygen: ['M 214 26 L 236 -6', 'M 62 44 L 26 -8'],
  waterIn: ['M -14 44 L 44 62', 'M 334 116 L 268 112', 'M 160 236 L 158 176', 'M -14 168 L 40 156'],
  waterOut: ['M 44 62 L -14 44', 'M 268 112 L 334 116', 'M 158 176 L 160 236', 'M 40 156 L -14 168'],
};

const STREAM_COLOR = {
  light: '#f5c84a',
  water: '#5aa9e6',
  co2: '#9aa0a6',
  glucose: '#f08a4b',
  oxygen: '#3bafa9',
  waterIn: '#5aa9e6',
  waterOut: '#5aa9e6',
};

const PARTICLES = '/games/plant-cell/art/particles.svg';
const STREAM_SPRITE = {
  light: `${PARTICLES}#particle-sunlight`,
  water: `${PARTICLES}#particle-water`,
  waterIn: `${PARTICLES}#particle-water`,
  waterOut: `${PARTICLES}#particle-water`,
  co2: `${PARTICLES}#particle-co2`,
  glucose: `${PARTICLES}#particle-glucose`,
  oxygen: `${PARTICLES}#particle-oxygen`,
};

function Stream({ kind, lanes, perLane, duration, animate }) {
  if (perLane <= 0) return null;
  const color = STREAM_COLOR[kind];
  const sprite = STREAM_SPRITE[kind];
  const radius = kind === 'light' ? 9.5 : kind === 'co2' ? 8 : kind === 'oxygen' ? 8 : 7.2;
  return (
    <g aria-hidden="true">
      {lanes.map((d, laneIndex) => (
        <g key={`${kind}-${laneIndex}`}>
          <path d={d} fill="none" stroke={color} strokeWidth="1.2" strokeDasharray="3 5" opacity="0.35" />
          {animate && Array.from({ length: perLane }, (_, i) => (
            <use key={i} href={sprite} x={-radius} y={-radius} width={radius * 2} height={radius * 2}>
              <animateMotion
                path={d}
                dur={`${duration}s`}
                begin={`${-(i * duration) / perLane}s`}
                repeatCount="indefinite"
              />
            </use>
          ))}
        </g>
      ))}
    </g>
  );
}

function Hotspot({ id, x, y, w, h, rx, label, selected, onSelect }) {
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={rx}
        fill="transparent"
        stroke={selected ? '#d1544f' : 'transparent'}
        strokeWidth="2.5"
        strokeDasharray="5 4"
        className="pc-hotspot"
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-pressed={selected}
        onClick={() => onSelect(id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(id);
          }
        }}
      />
    </g>
  );
}

export function CellView({
  // 0–100, how full the central vacuole is.
  vacuoleFill = 40,
  photosynthesis = null,
  waterFlow = null,
  selectedId = null,
  onSelectOrganelle = null,
  reducedMotion = false,
  particleBudget = 2,
  title = 'Plant cell',
  // The room scenes nest this cell inside their magnifying lens: no stage
  // class, and placed with x / y / width / height.
  className = 'pc-cell',
  ...placement
}) {
  // A cell short of water pulls its membrane away from the wall — the gap is
  // exactly what plasmolysis looks like down a microscope.
  const vacRx = VACUOLE.minRx + (VACUOLE.maxRx - VACUOLE.minRx) * (vacuoleFill / 100);
  const vacRy = VACUOLE.minRy + (VACUOLE.maxRy - VACUOLE.minRy) * (vacuoleFill / 100);

  const animate = !reducedMotion;
  const selectable = typeof onSelectOrganelle === 'function';
  const perLane = (amount) => Math.min(particleBudget, Math.round(amount * particleBudget));

  return (
    <svg
      className={className}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={title}
      preserveAspectRatio="xMidYMid meet"
      {...placement}
    >
      <title>{title}</title>

      <g aria-hidden="true">
        {/* Cell wall — the outermost layer, thick and rigid. */}
        <rect x="5" y="3" width="310" height="214" rx="26" fill="#8DB255" stroke="#4E7A2C" strokeWidth="2.5" />
        <path d="M 22 10 C 14 12 11 18 11 28" fill="none" stroke="#C5E09A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 298 210 C 306 208 309 202 309 192" fill="none" stroke="#6E9A3C" strokeWidth="2.5" strokeLinecap="round" />

        {/* Cell membrane, holding the cytoplasm. */}
        <rect x="16" y="14" width="288" height="192" rx="18" fill="#DCEEDC" stroke="#2E7D64" strokeWidth="3" />
        {[[84, 66], [240, 112], [118, 170], [206, 60], [60, 172], [262, 190]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#B9D7BC" />
        ))}

        {/* Vacuole — the store. Grows and shrinks with what is in it. */}
        <ellipse cx={VACUOLE.x} cy={VACUOLE.y} rx={vacRx} ry={vacRy} fill="#B5DEF5" stroke="#5AAEE6" strokeWidth="2.5" />
        <ellipse cx={VACUOLE.x - vacRx * 0.4} cy={VACUOLE.y - vacRy * 0.45} rx={vacRx * 0.32} ry={vacRy * 0.2} fill="#E3F4FC" />

        {/* Nucleus, pushed to the side by the vacuole. */}
        <circle cx={NUCLEUS.x} cy={NUCLEUS.y} r={NUCLEUS.r} fill="#C7A6EC" stroke="#7E4CB8" strokeWidth="2.5" />
        <circle cx={NUCLEUS.x + 6} cy={NUCLEUS.y + 3} r={NUCLEUS.r * 0.38} fill="#8A55C4" />
        <ellipse cx={NUCLEUS.x - 9} cy={NUCLEUS.y - 10} rx="6" ry="3.5" fill="#E7D8F7" transform={`rotate(-30 ${NUCLEUS.x - 9} ${NUCLEUS.y - 10})`} />

        {CHLOROPLAST_SPOTS.map(({ x, y, tilt }) => (
          <g key={`${x}-${y}`} transform={`rotate(${tilt} ${x} ${y})`}>
            <ellipse cx={x} cy={y} rx="17" ry="9.5" fill="#8FD16A" stroke="#3F8F3A" strokeWidth="2" />
            {[-8, 0, 8].map((dx) => (
              <g key={dx} fill="#4CA84A" stroke="#2E7D32" strokeWidth="0.7">
                <ellipse cx={x + dx} cy={y - 2} rx="3.4" ry="1.7" />
                <ellipse cx={x + dx} cy={y + 1.4} rx="3.4" ry="1.7" />
              </g>
            ))}
          </g>
        ))}

        {MITOCHONDRIA_SPOTS.map(({ x, y, tilt }) => (
          <g key={`${x}-${y}`} transform={`rotate(${tilt} ${x} ${y})`}>
            <ellipse cx={x} cy={y} rx="15" ry="8" fill="#F08A4B" stroke="#B4531F" strokeWidth="2" />
            <path d={`M ${x - 10} ${y} q 2.5 -6 5 0 t 5 0 t 5 0 t 5 0`} fill="none" stroke="#FDE3CC" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        ))}

        {RIBOSOME_SPOTS.map(({ x, y }) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="#C98B4E" stroke="#86552F" strokeWidth="0.8" />
        ))}
      </g>

      {photosynthesis && (
        <g>
          <Stream kind="light" lanes={LANES.light} perLane={perLane(photosynthesis.light / 100)} duration={1.6} animate={animate} />
          <Stream kind="water" lanes={LANES.water} perLane={perLane(photosynthesis.water / 100)} duration={2.6} animate={animate} />
          <Stream kind="co2" lanes={LANES.co2} perLane={perLane(photosynthesis.co2 / 100)} duration={2.4} animate={animate} />
          <Stream kind="glucose" lanes={LANES.glucose} perLane={perLane(photosynthesis.rate)} duration={2.2} animate={animate} />
          <Stream kind="oxygen" lanes={LANES.oxygen} perLane={perLane(photosynthesis.rate)} duration={2} animate={animate} />
        </g>
      )}

      {waterFlow && waterFlow.direction !== 'still' && (
        <Stream
          kind={waterFlow.direction === 'in' ? 'waterIn' : 'waterOut'}
          lanes={waterFlow.direction === 'in' ? LANES.waterIn : LANES.waterOut}
          perLane={perLane(waterFlow.strength)}
          duration={Math.max(1.1, 3.4 - waterFlow.strength * 2)}
          animate={animate}
        />
      )}

      {selectable && (
        <g>
          <Hotspot id="cellWall" x={160} y={9} w={300} h={16} rx={8} label={ORGANELLES.cellWall.name} selected={selectedId === 'cellWall'} onSelect={onSelectOrganelle} />
          <Hotspot id="membrane" x={160} y={24} w={286} h={16} rx={8} label={ORGANELLES.membrane.name} selected={selectedId === 'membrane'} onSelect={onSelectOrganelle} />
          <Hotspot id="vacuole" x={VACUOLE.x} y={VACUOLE.y} w={vacRx * 2} h={vacRy * 2} rx={vacRy} label={ORGANELLES.vacuole.name} selected={selectedId === 'vacuole'} onSelect={onSelectOrganelle} />
          <Hotspot id="nucleus" x={NUCLEUS.x} y={NUCLEUS.y} w={54} h={54} rx={27} label={ORGANELLES.nucleus.name} selected={selectedId === 'nucleus'} onSelect={onSelectOrganelle} />
          <Hotspot id="chloroplast" x={CHLOROPLAST_SPOTS[2].x} y={CHLOROPLAST_SPOTS[2].y} w={40} h={26} rx={13} label={ORGANELLES.chloroplast.name} selected={selectedId === 'chloroplast'} onSelect={onSelectOrganelle} />
          <Hotspot id="chloroplast" x={CHLOROPLAST_SPOTS[5].x} y={CHLOROPLAST_SPOTS[5].y} w={40} h={26} rx={13} label={ORGANELLES.chloroplast.name} selected={selectedId === 'chloroplast'} onSelect={onSelectOrganelle} />
          <Hotspot id="mitochondrion" x={MITOCHONDRIA_SPOTS[0].x} y={MITOCHONDRIA_SPOTS[0].y} w={42} h={24} rx={12} label={ORGANELLES.mitochondrion.name} selected={selectedId === 'mitochondrion'} onSelect={onSelectOrganelle} />
        </g>
      )}
    </svg>
  );
}
