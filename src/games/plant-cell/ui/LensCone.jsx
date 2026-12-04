// A cone from a point in the scene to the lens: the two tangent lines,
// closed by a chord the lens covers. Scenes draw it behind their subject so it
// seems to come out of the body.
function lensCone(lens, [px, py]) {
  const dx = px - lens.x;
  const dy = py - lens.y;
  const toPoint = Math.atan2(dy, dx);
  const spread = Math.acos(Math.min(1, lens.r / Math.hypot(dx, dy)));
  const onRim = (a) => `${lens.x + lens.r * Math.cos(a)} ${lens.y + lens.r * Math.sin(a)}`;
  return `M ${px} ${py} L ${onRim(toPoint - spread)} L ${onRim(toPoint + spread)} Z`;
}

// The cone and a dashed ring on the subject, in the lens's teal
// (MagnifierLens.jsx).
export function LensCone({ lens, target }) {
  return (
    <g aria-hidden="true">
      <path d={lensCone(lens, target)} fill="#FFF7DE" opacity="0.5" stroke="#17736E" strokeWidth="1" strokeOpacity="0.45" strokeLinejoin="round" />
      <circle cx={target[0]} cy={target[1]} r="6" fill="none" stroke="#17736E" strokeWidth="1.5" strokeDasharray="3 2" />
    </g>
  );
}
