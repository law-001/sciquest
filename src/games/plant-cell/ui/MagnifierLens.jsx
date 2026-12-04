import { useState } from 'react';

// A round magnifying lens drawn inside a room scene's SVG (PlantView here,
// AnimalView in the animal cell game). It shows one cell live, so the sliders
// change the whole organism and the inside of a cell in one picture.
// Clicking it — or Enter / Space — grows it into the middle of the room, big
// enough to read the cell while the room still shows round the edges; the
// lens again, the tint behind it, or Escape shrink it back. Transform and
// opacity only, and still when reduced motion is on.
//
// Everything is in the scene's own units. `renderCell(placement)` draws the
// cell (a 320 x 220 viewBox) at the { x, y, width, height } it is given.

export function MagnifierLens({
  // { x, y, r } — where the lens sits.
  lens,
  // { x, y, scale } — where it moves to, and how much it grows, when clicked.
  zoom,
  // The cell's 320 x 220 viewBox is drawn at this scale inside the lens.
  cellScale,
  // How far the tint reaches past the viewBox, so it covers the bleed too.
  bleed,
  viewW,
  viewH,
  label,
  reducedMotion = false,
  renderCell,
}) {
  const [isZoomed, setIsZoomed] = useState(false);
  // The game's own reduced-motion setting, on top of the OS one in styles.css.
  const stillStyle = reducedMotion ? { transition: 'none' } : undefined;
  const cellW = 320 * cellScale;
  const cellH = 220 * cellScale;

  function handleKey(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsZoomed((zoomed) => !zoomed);
    } else if (e.key === 'Escape') {
      setIsZoomed(false);
    }
  }

  return (
    <>
      <defs>
        <clipPath id="pc-lens-clip">
          <circle cx={lens.x} cy={lens.y} r={lens.r} />
        </clipPath>
      </defs>
      <rect
        className={`pc-lens-scrim${isZoomed ? ' is-on' : ''}`}
        x={-bleed} y={-bleed} width={viewW + bleed * 2} height={viewH + bleed * 2}
        fill="#3A2A24"
        style={stillStyle}
        aria-hidden="true"
        onClick={() => setIsZoomed(false)}
      />
      <g
        className={`pc-lens${isZoomed ? ' is-zoomed' : ''}`}
        style={{
          ...stillStyle,
          transformOrigin: `${lens.x}px ${lens.y}px`,
          transform: isZoomed
            ? `translate(${zoom.x - lens.x}px, ${zoom.y - lens.y}px) scale(${zoom.scale})`
            : 'none',
        }}
        role="button"
        tabIndex={0}
        aria-pressed={isZoomed}
        aria-label={label}
        onClick={() => setIsZoomed((zoomed) => !zoomed)}
        onKeyDown={handleKey}
      >
        <circle cx={lens.x} cy={lens.y} r={lens.r} fill="#fffaf0" />
        <g clipPath="url(#pc-lens-clip)">
          {renderCell({ x: lens.x - cellW / 2, y: lens.y - cellH / 2, width: cellW, height: cellH })}
        </g>
        <circle className="pc-lens__rim" cx={lens.x} cy={lens.y} r={lens.r} fill="none" stroke="#17736E" strokeWidth="4" />
        <circle cx={lens.x} cy={lens.y} r={lens.r - 3.5} fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.5" />
      </g>
      <text
        className="pc-lens-hint"
        x={lens.x} y={lens.y + lens.r + 14}
        textAnchor="middle" fontSize="8" fontWeight="800" fill="#6E4A2C"
        opacity={isZoomed ? 0 : 1}
        style={stillStyle}
        aria-hidden="true"
      >
        Tap the lens to zoom in
      </text>
    </>
  );
}
