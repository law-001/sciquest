/* Ponds + the observation scene backdrop.
   PondHealthyShape / PondPollutedShape draw in a 1536 × 1024 box (the old cutscene pond PNGs);
   ObservationBackdrop draws in the observation scene's 1200 × 520 box and bleeds far past it
   on every side, so the scene can letterbox (meet) without ever showing an empty edge. */
import { useId } from "react";
import { Art } from "./Art.jsx";
import { BoulderShape, BushShape, CattailShape, CloudShape, GrassTuftShape, PineShape, RoundTreeShape } from "./nature.jsx";

const POND = "M180 560 C150 480 260 420 380 400 C470 340 640 350 760 380 C880 330 1060 320 1180 372 C1300 390 1420 450 1400 560 C1440 660 1340 760 1200 780 C1080 860 860 860 720 830 C560 880 360 850 280 780 C190 740 150 650 180 560 Z";
const inset = (s, dy = 0) => `translate(790 ${600 + dy}) scale(${s}) translate(-790 -600)`;

export function PondHealthyShape() {
  return (
    <g>
      <path d={POND} fill="#b88648" transform={inset(1.04, 6)} />
      <path d={POND} fill="#d9a866" />
      <path d={POND} fill="#2bb2f0" transform={inset(0.9, -14)} />
      <path d={POND} fill="#4cc3f6" transform={inset(0.74, -30)} />
      <g fill="#ffffff" opacity=".55">
        <ellipse cx="560" cy="480" rx="72" ry="10" />
        <ellipse cx="900" cy="520" rx="92" ry="10" />
        <ellipse cx="760" cy="690" rx="112" ry="12" />
        <ellipse cx="1040" cy="700" rx="60" ry="8" />
        <ellipse cx="470" cy="610" rx="40" ry="7" />
      </g>
      {[[1090, 540, 76, 36], [1210, 616, 56, 26]].map(([x, y, rx, ry]) => (
        <g key={x}>
          <ellipse cx={x} cy={y + 6} rx={rx + 10} ry={ry + 6} fill="none" stroke="#ffffff" strokeWidth="4" opacity=".45" />
          <path d={`M${x} ${y} L${x + rx} ${y - 8} A${rx} ${ry} 0 1 1 ${x + rx * 0.7} ${y - ry * 0.7} Z`} fill="#7cc242" />
          <path d={`M${x} ${y} L${x - rx * 0.8} ${y + ry * 0.3} M${x} ${y} L${x - rx * 0.1} ${y + ry * 0.9} M${x} ${y} L${x + rx * 0.6} ${y + ry * 0.7}`} stroke="#5aa832" strokeWidth="4" />
        </g>
      ))}
      {[[340, 470, 1.4], [270, 560, 1], [400, 650, 0.9], [1180, 420, 1.3], [1330, 560, 1], [1240, 760, 1.4], [1080, 790, 0.9], [360, 790, 1.3]].map(([x, y, s]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}><BoulderShape fill="#a3a19c" light="#c4c2bc" dark="#86847f" /></g>
      ))}
      <g transform="translate(300 470) scale(1.6)"><CattailShape /></g>
      <g transform="translate(1290 470) scale(1.45)"><CattailShape heads={1} /></g>
      <g transform="translate(250 720) scale(1.4)"><GrassTuftShape fill="#5aa845" /></g>
      <g transform="translate(1340 760) scale(1.4)"><GrassTuftShape fill="#5aa845" /></g>
      <g transform="translate(1060 420) scale(1.2)"><GrassTuftShape fill="#5aa845" /></g>
    </g>
  );
}

export function PondPollutedShape() {
  return (
    <g>
      <path d={POND} fill="#4a3328" transform={inset(1.04, 6)} />
      <path d={POND} fill="#6b4a3a" />
      <path d={POND} fill="#5b4034" transform={inset(0.95, -4)} />
      <path d={POND} fill="#b5bd52" transform={inset(0.9, -14)} />
      <path d={POND} fill="#3f5f5c" transform={inset(0.85, -20)} />
      <g fill="#4d6b66">
        <path d="M420 560 C480 520 600 530 660 560 C700 590 620 620 540 610 C470 606 400 590 420 560 Z" />
        <path d="M760 500 C820 470 960 470 1010 500 C1040 530 960 550 880 540 C820 540 740 530 760 500 Z" />
        <path d="M620 700 C700 670 860 680 900 710 C920 740 820 750 740 740 C670 736 590 726 620 700 Z" />
      </g>
      <g fill="#c2c85e">
        {[[300, 560, 46, 22], [360, 600, 30, 14], [520, 480, 24, 12], [700, 420, 30, 12], [1060, 430, 40, 16], [1240, 500, 34, 14], [1290, 600, 30, 12], [980, 760, 40, 14], [520, 760, 36, 14], [640, 620, 22, 10]].map(([x, y, rx, ry]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={rx} ry={ry} />
        ))}
      </g>
      <g fill="#d4d870">
        {[[290, 554], [330, 568], [1052, 426], [1236, 496], [984, 756], [516, 756]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="7" />)}
      </g>
      <g>
        {[[330, 430, "#a0704a"], [240, 640, "#8a6a4a"], [1180, 380, "#a0704a"], [1370, 640, "#8a6a4a"], [880, 840, "#a0704a"], [460, 820, "#8a6a4a"], [1120, 820, "#8a6a4a"]].map(([x, y, c]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="14" ry="8" fill={c} />
        ))}
      </g>
      <g transform="translate(290 480) scale(1.5)"><CattailShape wilted /></g>
      <g transform="translate(1280 470) scale(1.4)"><CattailShape wilted heads={1} /></g>
      <g transform="translate(520 760) scale(.9)"><CattailShape wilted heads={0} /></g>
      <g transform="translate(1110 750) scale(.9)"><CattailShape wilted heads={0} /></g>
    </g>
  );
}

export function PondHealthyArt(props) {
  return <Art viewBox="0 0 1536 1024" {...props}><PondHealthyShape /></Art>;
}

export function PondPollutedArt(props) {
  return <Art viewBox="0 0 1536 1024" {...props}><PondPollutedShape /></Art>;
}

/* ----- Observation backdrop (1200 × 520 + bleed) ----- */
const PALETTE = {
  polluted: {
    skyTop: "#f29a55", skyBottom: "#f8c07e", cloud: "#fde2b6", cloudShade: "#f6c995",
    hillFar: "#c39078", hillNear: "#a98068", treeline: "#8d6a5c",
    groundFar: "#9c9546", ground: "#8c8a3f", groundNear: "#7f7f39", patch: "#a08850", patchDark: "#74732f",
    grass: "#6d7a32", stream: "#b8ab90", streamShine: "#d6ccb4",
    tree: { dark: "#556228", light: "#77843a", glint: "#89964a", trunk: "#6b4a2e", trunkShade: "#583a22" },
    bush: { back: "#7a8236", front: "#8a9140", leaf: "#59602a" },
    rock: { fill: "#9a948a", light: "#b6b0a4", dark: "#7c766c" },
  },
  healthy: {
    skyTop: "#b5ead8", skyBottom: "#def6ea", cloud: "#ffffff", cloudShade: "#e8f6f0",
    hillFar: "#93d0bf", hillNear: "#7cc3ae", treeline: "#64a984",
    groundFar: "#a2dcb0", ground: "#8fd4a3", groundNear: "#7bc994", patch: "#a9e0b4", patchDark: "#6fbe8a",
    grass: "#5aa877", stream: "#9fd8f0", streamShine: "#d6f1fb",
    tree: { dark: "#3f7f60", light: "#82b26f", glint: "#97c483", trunk: "#a0603a", trunkShade: "#874d2b" },
    bush: { back: "#5aa877", front: "#6fbf86", leaf: "#2f7d55" },
    rock: { fill: "#a3a19c", light: "#c4c2bc", dark: "#86847f" },
  },
};

const TUFTS = [[40, 260], [210, 236], [330, 228], [470, 214], [700, 222], [880, 236], [990, 262], [1110, 300], [60, 400], [170, 330], [1160, 420], [250, 470], [980, 480], [1180, 220], [600, 206], [120, 470]];

export function ObservationBackdrop({ sick = false }) {
  const id = useId();
  const sky = `${id}-sky`;
  const p = sick ? PALETTE.polluted : PALETTE.healthy;
  return (
    <g>
      <defs>
        <linearGradient id={sky} gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2="170">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
      </defs>
      <rect x="-900" y="-700" width="3000" height="880" fill={`url(#${sky})`} />
      {[[140, 16, 0.9], [880, 6, 1.1], [690, 70, 0.55], [330, 74, 0.5], [1080, 66, 0.6]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><CloudShape fill={p.cloud} shade={p.cloudShade} /></g>
      ))}
      <path d="M-900 150 C-600 92 -300 120 -100 100 C100 80 260 122 420 98 C600 72 760 118 920 94 C1080 72 1250 112 1400 98 C1600 82 1800 112 2100 100 L2100 210 L-900 210 Z" fill={p.hillFar} />
      <g fill={p.treeline}>
        {sick
          ? [60, 96, 130, 250, 286, 520, 556, 840, 876, 912, 1000].map((x, i) => (
            <g key={x} transform={`translate(${x} ${166 - (i % 3) * 4}) scale(${0.34 + (i % 2) * 0.08})`}><PineShape fill={p.treeline} shade={p.treeline} trunk={p.treeline} /></g>
          ))
          : [[30, 160, 22], [64, 158, 26], [100, 162, 20], [300, 160, 24], [336, 158, 20], [560, 160, 26], [600, 162, 20], [760, 158, 24], [796, 160, 20], [930, 158, 22], [966, 160, 26]].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} />
          ))}
      </g>
      <path d="M-900 170 C-400 142 0 162 300 142 C520 128 700 160 900 144 C1100 130 1300 156 2100 150 L2100 230 L-900 230 Z" fill={p.hillNear} />
      {sick && (
        <g>
          <g fill="#b9a898" opacity=".75">
            <circle cx="1110" cy="56" r="20" /><circle cx="1132" cy="36" r="24" /><circle cx="1160" cy="18" r="28" /><circle cx="1196" cy="6" r="30" />
          </g>
          <g fill="#b08672">
            <rect x="1060" y="104" width="120" height="44" />
            <rect x="1092" y="64" width="12" height="44" />
            <rect x="1118" y="74" width="10" height="34" />
            <rect x="1150" y="90" width="22" height="18" />
          </g>
        </g>
      )}
      {/* ground */}
      <rect x="-900" y="170" width="3000" height="1100" fill={p.ground} />
      <path d="M-900 168 C-300 180 200 172 600 184 C900 192 1300 176 2100 182 L2100 236 C1400 228 900 250 600 236 C300 224 -300 244 -900 232 Z" fill={p.groundFar} />
      <path d="M-900 430 C-200 410 200 460 600 450 C1000 440 1400 420 2100 440 L2100 1300 L-900 1300 Z" fill={p.groundNear} />
      <g fill={p.patch} opacity=".7">
        <ellipse cx="160" cy="300" rx="120" ry="18" /><ellipse cx="1040" cy="320" rx="110" ry="16" /><ellipse cx="300" cy="470" rx="80" ry="12" /><ellipse cx="980" cy="470" rx="90" ry="12" />
      </g>
      <g fill={p.patchDark} opacity=".6">
        <ellipse cx="80" cy="370" rx="70" ry="10" /><ellipse cx="1140" cy="380" rx="70" ry="10" /><ellipse cx="660" cy="500" rx="120" ry="14" />
      </g>
      {/* stream */}
      <path d="M1030 172 C1080 178 1112 186 1120 198 C1132 214 1110 226 1150 240 C1190 254 1260 258 2100 264 L2100 286 C1240 282 1160 276 1122 256 C1088 236 1102 218 1094 204 C1084 192 1060 184 1020 178 Z" fill={p.stream} />
      <path d="M1140 246 C1180 256 1240 262 1320 264" stroke={p.streamShine} strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* trees */}
      {sick
        ? <g transform="translate(-110 -20) scale(1.15)"><RoundTreeShape {...p.tree} /></g>
        : <g transform="translate(1030 -10) scale(.92)"><RoundTreeShape {...p.tree} /></g>}
      {TUFTS.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${0.5 + (y / 520) * 0.7})`}><GrassTuftShape fill={p.grass} /></g>
      ))}
      {/* pond */}
      <g transform="translate(166 50) scale(.55)">{sick ? <PondPollutedShape /> : <PondHealthyShape />}</g>
      {sick && (
        <g fill="none" strokeLinecap="round">
          <path d="M1068 214 C1040 236 1010 232 990 252 C970 272 952 282 932 300" stroke="#6e5944" strokeWidth="22" />
          <path d="M1060 222 C1036 240 1012 240 994 258" stroke="#8d7760" strokeWidth="6" />
        </g>
      )}
      {/* foreground */}
      <g transform="translate(-70 360) scale(.85)"><BushShape {...p.bush} /></g>
      <g transform="translate(1050 372) scale(.75)"><BushShape {...p.bush} /></g>
      <g transform="translate(150 512) scale(.9)"><BoulderShape {...p.rock} /></g>
      <g transform="translate(1086 516) scale(.8)"><BoulderShape {...p.rock} /></g>
      <g transform="translate(70 540) scale(1.05)"><CattailShape wilted={sick} /></g>
      <g transform="translate(1150 545) scale(1)"><CattailShape wilted={sick} /></g>
    </g>
  );
}
