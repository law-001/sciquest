// Level 2's close-up cell, drawn like the lesson's "One Cell, Both Kinds"
// widget so students recognise it: a plant cell whose central vacuole fills
// and empties inside a rigid wall, or an animal cell with only a membrane.
// Same 320 x 220 viewBox as the other views so it slots into the stage. All
// plain SVG shapes, so it stays sharp at any size.

const CX = 160;
const CY = 112;

const CHLOROPLAST_SPOTS = [[0.5, 0.1], [0.9, 0.35], [0.82, 0.88], [0.28, 0.9]];

export function WaterCell({ kind, water, burst = false }) {
  const fill = Math.min(1, Math.max(0, water / 100));
  const isPlant = kind === 'plant';
  const label = isPlant
    ? `Plant cell. The central vacuole is ${Math.round(water)} percent full${fill >= 1 ? ' and pressing on the cell wall' : ''}.`
    : burst ? 'Animal cell. It has burst.' : `Animal cell, ${Math.round(water)} percent full of water.`;

  return (
    <svg className="pc-cell" viewBox="0 0 320 220" role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <title>{label}</title>
      <rect x="4" y="4" width="312" height="212" rx="14" fill="#fffaf0" stroke="rgba(43,36,23,0.12)" strokeWidth="1.5" />
      {isPlant ? <PlantCell fill={fill} /> : <AnimalCell fill={fill} burst={burst} />}
      <text x={CX} y="210" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4a4231">
        {isPlant ? 'PLANT CELL' : 'ANIMAL CELL'}
      </text>
    </svg>
  );
}

function PlantCell({ fill }) {
  // With less water the membrane pulls in from the wall; full, it presses on it.
  const gap = 6 + (1 - fill) * 30;
  const mx = 45 + gap;
  const my = 31 + gap;
  const mw = 230 - gap * 2;
  const mh = 160 - gap * 2;
  const vw = (mw - 70) * (0.2 + 0.8 * fill);
  const vh = (mh - 46) * (0.3 + 0.7 * fill);
  const membranePlasmolysed = Math.min(1, Math.max(0, (0.4 - fill) / 0.3));
  const vacuole = {
    shrivelled: 1 - Math.min(1, fill * 2),
    half: fill < 0.5 ? fill * 2 : (1 - fill) * 2,
    full: Math.max(0, fill * 2 - 1),
  };
  const vcx = CX + 18;
  const vx = vcx - vw / 2;
  const vy = CY - vh / 2;

  return (
    <g>
      {/* The rigid wall: a frame the membrane can press against but not push out. */}
      <rect x="40" y="26" width="240" height="170" rx="24" fill="#8DB255" stroke="#4E7A2C" strokeWidth="2.5" />
      <rect x="50" y="36" width="220" height="150" rx="16" fill="#fffaf0" stroke="#5B7F2F" strokeWidth="3" />
      <path d="M 58 30 C 50 31 45 36 44 44" fill="none" stroke="#C5E09A" strokeWidth="2.5" strokeLinecap="round" />
      <text x={CX} y="19" textAnchor="middle" fontSize="11" fontWeight="900" fill="#15803D">cell wall</text>

      {/* Membrane and cytoplasm: green when firm, fading to beige as the cell loses water. */}
      <rect x={mx} y={my} width={mw} height={mh} rx="18" fill="#DFF0E2" stroke="#2F7D5B" strokeWidth="3" opacity={1 - membranePlasmolysed} />
      <rect x={mx} y={my} width={mw} height={mh} rx="18" fill="#E8E2CE" stroke="#2F7D5B" strokeWidth="3" opacity={membranePlasmolysed} />

      <ellipse cx={vcx} cy={CY} rx={vw / 2} ry={vh / 2} fill="#B0C8D4" opacity={vacuole.shrivelled} />
      <ellipse cx={vcx} cy={CY} rx={vw / 2} ry={vh / 2} fill="#B8D6E4" opacity={vacuole.half} />
      <ellipse cx={vcx} cy={CY} rx={vw / 2} ry={vh / 2} fill="#C0E3F4" opacity={vacuole.full} />
      <ellipse cx={vcx} cy={CY} rx={vw / 2} ry={vh / 2} fill="none" stroke="#4FA3CB" strokeWidth="2.5" />
      <ellipse cx={vcx - vw * 0.2} cy={CY - vh * 0.27} rx={vw * 0.15} ry={vh * 0.1} fill="#FFFFFF" opacity="0.5" />
      <text x={CX + 18} y={CY + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f766e">central vacuole</text>

      <Nucleus cx={mx + 28} cy={my + 30} />
      {CHLOROPLAST_SPOTS.map(([fx, fy]) => {
        const x = mx + mw * fx;
        const y = my + mh * fy;
        return (
          <g key={`${fx}-${fy}`}>
            <ellipse cx={x} cy={y} rx="11" ry="6" fill="#8FD16A" stroke="#3F8F3A" strokeWidth="1.5" />
            {[-5, 0, 5].map((dx) => <ellipse key={dx} cx={x + dx} cy={y} rx="2" ry="2.6" fill="#4CA84A" />)}
          </g>
        );
      })}

      {fill >= 0.95 && (
        <g className="pc-turgor-arrows">
          {[[vx + vw - 4, CY - 8, 0], [CX + 10, vy - 12, -90], [vx - 28, CY + 8, 180], [CX + 26, vy + vh + 12, 90]].map(([x, y, rotation]) => (
            <path
              key={rotation}
              d="M 0 5 H 14 V 0 L 24 8 L 14 16 V 11 H 0 Z"
              fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" strokeLinejoin="round"
              transform={`translate(${x} ${y}) rotate(${rotation} 12 8)`}
            />
          ))}
          <text x={CX + 18} y={CY + 20} textAnchor="middle" fontSize="10" fontWeight="800" fill="#B45309">turgor pressure pushes out</text>
        </g>
      )}
    </g>
  );
}

function AnimalCell({ fill, burst }) {
  const rx = (120 + fill * 110) / 2;
  const ry = (84 + fill * 84) / 2;
  // Past 60% full the membrane stretches thin and pale.
  const swell = Math.max(0, (fill - 0.6) / 0.4);

  return (
    <g>
      <text x={CX} y="19" textAnchor="middle" fontSize="11" fontWeight="900" fill="#B45309">cell membrane — no cell wall</text>
      {burst ? (
        <g>
          {/* The torn membrane: curved scraps flung out round where the cell was. */}
          {Array.from({ length: 7 }, (_, i) => {
            const a = (i / 7) * Math.PI * 2 + 0.3;
            const at = (angle, grow) => [CX + Math.cos(angle) * (rx + grow), CY + Math.sin(angle) * (ry + grow)];
            const [x1, y1] = at(a - 0.14, 14);
            const [x2, y2] = at(a + 0.14, 14);
            const [qx, qy] = at(a, 22);
            return (
              <g key={i}>
                <path d={`M ${x1} ${y1} Q ${qx} ${qy} ${x2} ${y2}`} fill="none" stroke="#B4531F" strokeWidth="6" strokeLinecap="round" />
                <circle cx={x1} cy={y1} r="2.6" fill="#5AA9E6" />
              </g>
            );
          })}
          <Nucleus cx={CX - rx * 0.35} cy={CY - ry * 0.25} opacity={0.4} />
          <text x={CX} y={CY + 7} textAnchor="middle" fontSize="20" fontWeight="900" fill="#DC2626">BURST</text>
        </g>
      ) : (
        <g>
          <ellipse cx={CX} cy={CY} rx={rx} ry={ry} fill="#FDE3CC" stroke="#D76D2E" strokeWidth="3" opacity={1 - swell} />
          <ellipse cx={CX} cy={CY} rx={rx} ry={ry} fill="#FDE8D8" stroke="#E9A27A" strokeWidth="1.6" opacity={swell} />
          <ellipse cx={CX - rx * 0.45} cy={CY - ry * 0.62} rx={rx * 0.2} ry={ry * 0.11} fill="#FFFFFF" opacity="0.55" />
          <Nucleus cx={CX - rx * 0.35} cy={CY - ry * 0.25} />
        </g>
      )}
    </g>
  );
}

function Nucleus({ cx, cy, opacity = 1 }) {
  return (
    <g opacity={opacity}>
      <circle cx={cx} cy={cy} r="14" fill="#C7A6EC" stroke="#7E4CB8" strokeWidth="2" />
      <circle cx={cx + 3} cy={cy + 2} r="5.5" fill="#8A55C4" />
      <ellipse cx={cx - 5} cy={cy - 6} rx="3.5" ry="2" fill="#E7D8F7" />
    </g>
  );
}
