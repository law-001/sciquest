/* Lab Tent + mini-game art. viewBoxes match the PNGs they replace. */
import { useId } from "react";
import { Art } from "./Art.jsx";

/* ----- Bench scene ----- */
export function TentCanopyArt(props) {
  const n = 9;
  const w = 1000 / n;
  return (
    <Art viewBox="0 0 1000 333" {...props}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = i * w;
        const x1 = x0 + w;
        const mid = x0 + w / 2;
        const orange = i % 2 === 0;
        return (
          <g key={i}>
            <path d={`M${x0} 24 L${x1} 24 L${x1} 250 Q${mid} 326 ${x0} 250 Z`} fill={orange ? "#f47a1f" : "#f9d74a"} />
            <path d={`M${x0} 24 L${x0 + w * 0.34} 24 L${x0 + w * 0.22} 270 Q${x0 + w * 0.08} 262 ${x0} 250 Z`} fill={orange ? "#e2631a" : "#f0c23a"} />
            <path d={`M${mid + 8} 40 C${mid + 4} 120 ${mid + 10} 200 ${mid + 4} 290`} stroke={orange ? "#f8934a" : "#fbe37e"} strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d={`M${x1} 250 Q${mid} 326 ${x0} 250`} stroke={orange ? "#c9531a" : "#e0ad2c"} strokeWidth="5" fill="none" />
          </g>
        );
      })}
      <rect x="0" y="10" width="1000" height="18" rx="6" fill="#6b4226" />
      <rect x="0" y="10" width="1000" height="5" fill="#8a5a36" />
      <circle cx="500" cy="16" r="18" fill="#7a4a2a" />
      <circle cx="495" cy="10" r="6" fill="#9a6a44" />
    </Art>
  );
}

export function BenchSurfaceArt(props) {
  const tones = ["#ecd3a4", "#e8cd9c", "#ead0a1", "#e6c997", "#e9cf9f"];
  return (
    <Art viewBox="0 0 719 405" {...props}>
      {tones.map((t, i) => (
        <rect key={t} x="0" y={i * 81} width="719" height="81" fill={t} />
      ))}
      <g stroke="#a98250" strokeWidth="3">
        {[66, 147, 228, 309].map(y => <line key={y} x1="0" y1={y} x2="719" y2={y} />)}
      </g>
      <g stroke="#d4b27c" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8">
        <path d="M30 30 C140 24 260 36 400 28 M440 44 C540 40 620 48 700 42" />
        <path d="M20 104 C180 98 300 112 420 102 M470 118 C560 112 640 122 712 116" />
        <path d="M60 190 C200 184 330 196 470 186 M90 270 C230 262 380 276 520 266" />
        <path d="M10 352 C150 344 300 360 460 350 M500 380 C590 374 650 384 715 378" />
      </g>
      {[[196, 30], [512, 128], [540, 354], [250, 262]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <ellipse cx={x} cy={y} rx="16" ry="8" fill="#d2ad76" />
          <ellipse cx={x} cy={y} rx="7" ry="3.5" fill="#b38550" />
        </g>
      ))}
      <circle cx="84" cy="70" r="44" fill="none" stroke="#c49a63" strokeWidth="5" opacity=".35" />
      <circle cx="138" cy="102" r="10" fill="#c49a63" opacity=".25" />
      <circle cx="640" cy="260" r="36" fill="none" stroke="#c49a63" strokeWidth="5" opacity=".3" />
      <g fill="#5fb59b" opacity=".6">
        <circle cx="672" cy="180" r="7" /><circle cx="684" cy="190" r="4" /><circle cx="660" cy="190" r="3" /><circle cx="690" cy="176" r="3" />
      </g>
    </Art>
  );
}

export function BenchBeakerArt({ liquid = "#2bb3a3", ...props }) {
  return (
    <Art viewBox="0 0 160 164" {...props}>
      <path d="M38 62 L122 62 L122 140 Q122 148 114 148 L46 148 Q38 148 38 140 Z" fill={liquid} />
      <ellipse cx="80" cy="62" rx="42" ry="5" fill="#ffffff" opacity=".35" />
      <path d="M26 22 L134 22 L128 32 L128 140 Q128 154 114 154 L46 154 Q32 154 32 140 L32 34 Q30 28 24 26 Z" fill="#eef6f8" opacity=".35" stroke="#b9c9ce" strokeWidth="4" strokeLinejoin="round" />
      <rect x="42" y="40" width="8" height="96" rx="4" fill="#ffffff" opacity=".6" />
      <g stroke="#9fb3b8" strokeWidth="3" strokeLinecap="round">
        <line x1="112" y1="50" x2="122" y2="50" /><line x1="116" y1="70" x2="122" y2="70" /><line x1="112" y1="90" x2="122" y2="90" /><line x1="116" y1="110" x2="122" y2="110" />
      </g>
      <g fill="#ffffff" opacity=".55">
        <circle cx="70" cy="92" r="6" /><circle cx="86" cy="110" r="4" /><circle cx="76" cy="124" r="3" />
      </g>
    </Art>
  );
}

/* ----- Test tool icons ----- */
export function PhStripToolArt(props) {
  return (
    <Art viewBox="0 0 253 256" {...props}>
      <g transform="rotate(-8 120 140)">
        <rect x="74" y="34" width="56" height="190" rx="6" fill="#e9d5b0" />
        <rect x="84" y="28" width="56" height="190" rx="6" fill="#f0dfbe" />
        <rect x="94" y="24" width="56" height="190" rx="6" fill="#f6e8cc" />
        <rect x="70" y="110" width="84" height="26" rx="6" fill="#8b5cf6" />
        <rect x="70" y="110" width="84" height="8" rx="4" fill="#a98bf8" />
      </g>
      <g transform="rotate(-6 176 140)">
        <rect x="140" y="30" width="58" height="200" rx="6" fill="#fbf0d8" />
        <rect x="140" y="30" width="10" height="200" rx="4" fill="#efdcb8" />
        <rect x="150" y="106" width="40" height="28" rx="3" fill="#e53935" />
        <rect x="150" y="138" width="40" height="28" rx="3" fill="#f57c00" />
        <rect x="150" y="170" width="40" height="28" rx="3" fill="#fbc02d" />
        <rect x="150" y="202" width="40" height="24" rx="3" fill="#2ecc71" />
      </g>
    </Art>
  );
}

export function OxygenProbeToolArt(props) {
  return (
    <Art viewBox="0 0 253 256" {...props}>
      <path d="M118 30 C150 6 200 10 210 40 C220 70 200 90 206 120 C212 150 196 170 198 196" stroke="#5b3a22" strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray="2 9" />
      <path d="M118 30 C150 6 200 10 210 40 C220 70 200 90 206 120 C212 150 196 170 198 196" stroke="#6b4426" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="182" y="190" width="34" height="56" rx="6" fill="#9aa3ab" />
      <rect x="182" y="190" width="12" height="56" rx="4" fill="#c3c9ce" />
      <rect x="190" y="210" width="18" height="5" rx="2" fill="#4b5258" />
      <rect x="190" y="222" width="18" height="5" rx="2" fill="#4b5258" />
      <rect x="186" y="184" width="26" height="10" rx="3" fill="#5b6268" />
      <path d="M64 46 C64 26 80 14 100 14 L128 14 C148 14 162 28 162 48 L162 96 C162 116 150 126 150 150 L150 220 C150 236 138 246 122 246 L104 246 C88 246 76 236 76 220 L76 150 C76 126 64 116 64 96 Z" fill="#2f9ae0" />
      <path d="M64 46 C64 26 80 14 100 14 L108 14 C88 18 78 30 78 50 L78 96 C78 116 90 126 90 150 L90 230 C82 226 76 222 76 214 L76 150 C76 126 64 116 64 96 Z" fill="#5db6ef" />
      <path d="M78 150 C78 136 84 130 92 130 L92 232 C84 230 78 226 78 218 Z M148 150 C148 136 142 130 134 130 L134 232 C142 230 148 226 148 218 Z" fill="#6b3f22" />
      <circle cx="113" cy="70" r="40" fill="#1f6fa8" />
      <circle cx="113" cy="70" r="32" fill="#d8eef2" />
      <path d="M92 56 C98 46 110 42 120 44" stroke="#ffffff" strokeWidth="6" fill="none" strokeLinecap="round" />
    </Art>
  );
}

export function ThermometerToolArt(props) {
  return (
    <Art viewBox="0 0 171 256" {...props}>
      <rect x="62" y="12" width="48" height="190" rx="24" fill="#f7ead2" />
      <circle cx="86" cy="206" r="38" fill="#f7ead2" />
      <rect x="62" y="12" width="12" height="180" rx="6" fill="#fdf6e8" />
      <rect x="78" y="88" width="16" height="110" rx="8" fill="#e53935" />
      <circle cx="86" cy="206" r="28" fill="#e53935" />
      <circle cx="76" cy="196" r="8" fill="#ff8a80" />
      <g stroke="#2b2b2b" strokeWidth="4" strokeLinecap="round">
        {[44, 64, 84, 104, 124, 144].map((y, i) => <line key={y} x1="100" y1={y} x2={i % 2 ? 106 : 112} y2={y} />)}
      </g>
    </Art>
  );
}

export function PollutionVialToolArt(props) {
  return (
    <Art viewBox="0 0 246 256" {...props}>
      <rect x="54" y="152" width="138" height="78" rx="8" fill="#5a3720" />
      <rect x="54" y="214" width="138" height="20" rx="6" fill="#4a2c18" />
      <path d="M96 44 L150 44 L150 70 C176 82 186 102 186 128 L186 190 C186 206 174 216 160 216 L86 216 C72 216 60 206 60 190 L60 128 C60 102 70 82 96 70 Z" fill="#eef4f4" opacity=".9" />
      <path d="M64 112 L182 112 L182 190 C182 204 172 212 160 212 L86 212 C74 212 64 204 64 190 Z" fill="#f57c00" />
      <rect x="64" y="112" width="118" height="10" fill="#ff9a3c" />
      <g fill="#ffd2a0" opacity=".7"><circle cx="150" cy="140" r="4" /><circle cx="140" cy="170" r="3" /><circle cx="160" cy="186" r="3" /></g>
      <rect x="72" y="80" width="10" height="110" rx="5" fill="#ffffff" opacity=".55" />
      <rect x="90" y="40" width="66" height="12" rx="5" fill="#dfe7ea" />
      <path d="M94 12 L152 12 L148 44 L98 44 Z" fill="#c98b4e" />
      <rect x="92" y="8" width="62" height="12" rx="5" fill="#d9a066" />
      <g fill="#a46c38"><circle cx="110" cy="26" r="2.5" /><circle cx="130" cy="32" r="2.5" /><circle cx="140" cy="22" r="2" /></g>
      <rect x="54" y="186" width="20" height="44" rx="4" fill="#6b4426" />
      <rect x="172" y="186" width="20" height="44" rx="4" fill="#6b4426" />
    </Art>
  );
}

export function MicroscopeToolArt(props) {
  return (
    <Art viewBox="0 0 213 256" {...props}>
      <path d="M44 236 C44 214 66 206 96 206 L170 206 C186 206 190 222 182 236 Z" fill="#158b7c" />
      <path d="M50 226 C54 214 72 210 96 210 L130 210 L130 222 L96 222 C80 222 64 224 50 226 Z" fill="#1fae9b" />
      <path d="M140 210 C172 180 176 124 146 92 L162 78 C200 116 196 186 160 214 Z" fill="#1fae9b" />
      <path d="M150 96 L162 84 C190 116 192 160 178 190 C184 158 176 122 150 96 Z" fill="#158b7c" />
      <rect x="52" y="136" width="108" height="14" rx="4" fill="#1fae9b" />
      <rect x="52" y="146" width="108" height="8" fill="#158b7c" />
      <rect x="66" y="132" width="22" height="7" rx="3" fill="#6b4426" />
      <rect x="122" y="132" width="22" height="7" rx="3" fill="#6b4426" />
      <circle cx="104" cy="182" r="18" fill="#cfe7ea" stroke="#1fae9b" strokeWidth="5" />
      <g transform="rotate(-26 112 70)">
        <rect x="92" y="24" width="40" height="96" rx="8" fill="#1fae9b" />
        <rect x="92" y="24" width="14" height="96" fill="#3cc9b5" />
        <rect x="88" y="6" width="48" height="26" rx="6" fill="#f3ead2" />
        <ellipse cx="112" cy="8" rx="20" ry="6" fill="#4a3a30" />
        <rect x="98" y="118" width="28" height="18" rx="4" fill="#f3ead2" />
      </g>
      <circle cx="152" cy="86" r="13" fill="#158b7c" />
      <circle cx="152" cy="86" r="6" fill="#3cc9b5" />
    </Art>
  );
}

/* ----- pH mini-game ----- */
export function PhJarArt(props) {
  return (
    <Art viewBox="0 0 440 402" {...props}>
      <path d="M100 76 L340 76 C356 76 366 90 366 106 L366 350 C366 372 350 386 328 386 L112 386 C90 386 74 372 74 350 L74 106 C74 90 84 76 100 76 Z" fill="#f7ecd8" />
      <path d="M84 136 C150 124 290 146 356 132 L356 348 C356 366 344 376 326 376 L114 376 C96 376 84 366 84 348 Z" fill="#7d5c36" />
      <path d="M84 136 C150 124 290 146 356 132 L356 150 C290 162 150 140 84 152 Z" fill="#8a6a42" />
      <path d="M86 344 C110 330 140 336 170 328 C210 320 250 336 290 326 C320 320 340 330 354 340 L354 350 C354 366 342 374 326 374 L114 374 C98 374 86 366 86 350 Z" fill="#5e4426" />
      <g fill="#4a3420">{[[120, 340], [160, 332], [208, 344], [250, 334], [300, 346], [330, 336], [140, 356], [280, 360]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" />)}</g>
      <g fill="none" stroke="#a88a5e" strokeWidth="3"><circle cx="174" cy="200" r="9" /><circle cx="258" cy="178" r="6" /><circle cx="246" cy="240" r="6" /></g>
      <g stroke="#3a2c24" strokeWidth="5" strokeLinecap="round">
        {[170, 202, 234, 266, 298].map(y => <line key={y} x1="104" y1={y} x2="126" y2={y} />)}
      </g>
      <rect x="84" y="88" width="14" height="250" rx="7" fill="#ffffff" opacity=".35" />
      <rect x="92" y="62" width="256" height="26" rx="8" fill="#f3ead7" />
      <rect x="88" y="14" width="264" height="54" rx="14" fill="#4a3a30" />
      <g stroke="#3a2c24" strokeWidth="5">{Array.from({ length: 13 }, (_, i) => <line key={i} x1={108 + i * 19} y1="24" x2={108 + i * 19} y2="60" />)}</g>
      <rect x="88" y="14" width="264" height="10" rx="5" fill="#5e4a3e" />
    </Art>
  );
}

const STRIP_COLOR = { dry: null, wet: "#f5b324", acidic: "#f26a1b" };

export function PhStripArt({ state = "dry", ...props }) {
  const c = STRIP_COLOR[state];
  return (
    <Art viewBox="0 0 224 336" {...props}>
      <rect x="96" y="32" width="38" height="276" rx="4" fill="#3a2a20" />
      <rect x="92" y="30" width="38" height="276" rx="4" fill="#fdf2dc" />
      <rect x="92" y="30" width="8" height="276" rx="3" fill="#fffaf0" />
      {c && (
        <>
          <rect x="92" y="190" width="38" height="116" rx="4" fill={c} />
          <path d="M92 190 C104 182 118 196 130 186 L130 200 C118 206 104 194 92 202 Z" fill={c} opacity=".55" />
          <rect x="96" y="200" width="6" height="100" rx="3" fill="#ffffff" opacity=".3" />
        </>
      )}
    </Art>
  );
}

/* ----- Sample vials (pollution mini-game). kind: "acid" | "metal" | "thermal" ----- */
const VIAL = {
  acid: { liquid: "#8b5cf6", light: "#a98bf8" },
  metal: { liquid: "#f07a1d", light: "#f8a24c" },
  thermal: { liquid: "#e53935", light: "#ff6f61" },
};

export function VialArt({ kind = "metal", ...props }) {
  const v = VIAL[kind] ?? VIAL.metal;
  return (
    <Art viewBox="0 0 320 480" {...props}>
      {kind === "thermal" && (
        <path d="M150 20 C136 36 160 48 146 64 M176 34 C164 48 186 58 174 72" stroke="#f2b8b0" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".8" />
      )}
      <rect x="92" y="190" width="136" height="110" rx="10" fill="#5a3720" />
      <rect x="112" y="72" width="96" height="378" rx="48" fill="#eef4f6" opacity=".85" />
      <path d="M118 170 L202 170 L202 402 C202 426 184 444 160 444 C136 444 118 426 118 402 Z" fill={v.liquid} />
      <rect x="118" y="170" width="84" height="12" fill={v.light} />
      {kind === "metal" && (
        <g fill="#3a2a20">
          {[[176, 214, 9], [146, 262, 10], [168, 300, 8], [140, 340, 7], [178, 366, 9], [150, 404, 6], [134, 214, 3], [190, 250, 3], [160, 236, 3], [186, 320, 3], [132, 300, 3]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}
        </g>
      )}
      {kind === "thermal" && <path d="M140 190 C170 210 132 240 160 266 C186 290 142 318 168 344 C186 362 150 390 164 420" stroke={v.light} strokeWidth="8" fill="none" strokeLinecap="round" />}
      <g fill="#ffffff" opacity=".55">
        <circle cx="178" cy="196" r="5" /><circle cx="150" cy="300" r="4" /><circle cx="170" cy="360" r="6" /><circle cx="150" cy="390" r="3" />
      </g>
      <rect x="124" y="100" width="12" height="320" rx="6" fill="#ffffff" opacity=".5" />
      {/* holder band */}
      <rect x="96" y="232" width="128" height="40" rx="8" fill="#7a4a28" />
      <rect x="96" y="232" width="128" height="12" rx="6" fill="#94603a" />
      {/* rim + cork */}
      <rect x="104" y="64" width="112" height="22" rx="10" fill="#dfe7ea" />
      <path d="M116 24 L204 24 L196 70 L124 70 Z" fill="#c98b4e" />
      <rect x="112" y="18" width="96" height="16" rx="7" fill="#d9a066" />
      <g fill="#a46c38"><circle cx="138" cy="44" r="3.5" /><circle cx="162" cy="54" r="3" /><circle cx="182" cy="40" r="3.5" /><circle cx="150" cy="30" r="2.5" /></g>
    </Art>
  );
}

/* ----- Temperature mini-game ----- */
export function TempThermometerArt(props) {
  return (
    <Art viewBox="0 0 256 384" {...props}>
      <rect x="92" y="14" width="72" height="276" rx="36" fill="#2b1d17" />
      <circle cx="128" cy="300" r="66" fill="#2b1d17" />
      <rect x="102" y="24" width="52" height="270" rx="26" fill="#f8ecd8" />
      <circle cx="128" cy="300" r="56" fill="#f8ecd8" />
      <rect x="116" y="80" width="24" height="210" rx="12" fill="#e53935" />
      <circle cx="128" cy="300" r="42" fill="#e53935" />
      <circle cx="112" cy="284" r="11" fill="#ff8a80" />
      <rect x="120" y="86" width="6" height="190" rx="3" fill="#ff6f61" />
      <g stroke="#2b1d17" strokeWidth="5" strokeLinecap="round">
        {[60, 84, 108, 132, 156, 180, 204].map((y, i) => <line key={y} x1="146" y1={y} x2={i % 2 ? 154 : 160} y2={y} />)}
      </g>
    </Art>
  );
}

/* The glass is see-through: ContainerBeaker draws the water behind it. */
export function TempBeakerGlassArt(props) {
  return (
    <Art viewBox="0 0 720 777" {...props}>
      <path d="M138 250 L138 680 C138 712 164 730 196 730 L524 730 C556 730 582 712 582 680 L582 250 Z" fill="#f4f6f8" opacity=".38" />
      <path d="M138 250 L138 680 C138 712 164 730 196 730 L524 730 C556 730 582 712 582 680 L582 250" fill="none" stroke="#2b1d17" strokeWidth="9" />
      <ellipse cx="360" cy="660" rx="190" ry="26" fill="none" stroke="#d9dde2" strokeWidth="4" />
      <rect x="166" y="270" width="12" height="380" rx="6" fill="#ffffff" opacity=".7" />
      <g stroke="#2b1d17" strokeWidth="12" strokeLinecap="round">
        <line x1="186" y1="390" x2="232" y2="390" /><line x1="186" y1="476" x2="232" y2="476" /><line x1="186" y1="566" x2="232" y2="566" />
      </g>
      <path d="M112 150 L608 150 L604 240 C604 252 594 260 582 260 L138 260 C126 260 116 252 116 240 Z" fill="#b86a2c" stroke="#2b1d17" strokeWidth="7" />
      <path d="M120 160 L604 160 L604 182 L120 182 Z" fill="#c97a38" />
      <path d="M150 210 C260 214 380 206 560 212" stroke="#9a5420" strokeWidth="4" fill="none" opacity=".6" />
      <ellipse cx="360" cy="128" rx="238" ry="36" fill="#2b1d17" />
      <ellipse cx="364" cy="124" rx="216" ry="26" fill="#f3f1ec" />
      <path d="M172 118 C210 104 260 100 300 102" stroke="#ffffff" strokeWidth="8" fill="none" strokeLinecap="round" />
    </Art>
  );
}

/* ----- Microscope mini-game ----- */
export function MicroFieldArt(props) {
  const id = useId();
  const glow = `${id}-glow`;
  const cell = (x, y, r) => (
    <g key={`c${x}-${y}`}>
      <circle cx={x} cy={y} r={r} fill="#8fded6" stroke="#62c7bd" strokeWidth="3" />
      <g fill="#62c7bd">
        <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.1} /><circle cx={x + r * 0.25} cy={y - r * 0.3} r={r * 0.08} />
        <circle cx={x + r * 0.1} cy={y + r * 0.3} r={r * 0.1} /><circle cx={x - r * 0.1} cy={y + r * 0.05} r={r * 0.07} />
      </g>
    </g>
  );
  const rod = (x, y, rot) => (
    <ellipse key={`r${x}-${y}`} cx={x} cy={y} rx="26" ry="9" transform={`rotate(${rot} ${x} ${y})`} fill="#8fded6" stroke="#62c7bd" strokeWidth="3" />
  );
  return (
    <Art viewBox="0 0 799 500" {...props}>
      <defs>
        <radialGradient id={glow} cx="50%" cy="50%" r="55%">
          <stop offset="0" stopColor="#b5efe9" />
          <stop offset="1" stopColor="#4fc0b6" />
        </radialGradient>
      </defs>
      <ellipse cx="400" cy="250" rx="396" ry="246" fill="#3a2622" />
      <ellipse cx="400" cy="250" rx="372" ry="226" fill={`url(#${glow})`} />
      {[cell(156, 122, 30), cell(624, 112, 30), cell(144, 348, 34), cell(694, 322, 28), cell(150, 228, 20), cell(542, 412, 18), cell(268, 86, 14), cell(204, 380, 14), cell(636, 380, 14), cell(694, 178, 12), cell(708, 176, 10)]}
      {[rod(100, 192, -50), rod(228, 120, -60), rod(448, 58, -30), rod(696, 262, 20), rod(598, 358, -60), rod(296, 432, 15), rod(92, 290, 20)]}
      <g fill="#62c7bd" opacity=".7">
        {[[300, 50], [380, 64], [500, 40], [560, 66], [740, 230], [728, 290], [60, 260], [70, 210], [480, 450], [400, 440], [250, 456], [660, 440], [520, 430]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" />)}
      </g>
    </Art>
  );
}

export function MicroContaminantArt(props) {
  const spokes = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <Art viewBox="0 0 256 240" {...props}>
      {spokes.map(a => (
        <g key={a} transform={`rotate(${a} 128 120)`}>
          <rect x="122" y="20" width="12" height="60" rx="6" fill="#7fa3c0" />
          <circle cx="128" cy="22" r="16" fill="#8fb3cf" />
          <circle cx="123" cy="17" r="5" fill="#d3e3ef" />
        </g>
      ))}
      <circle cx="128" cy="120" r="62" fill="#8fb3cf" />
      <path d="M128 182 C164 182 190 154 190 120 C190 150 160 170 128 170 C96 170 72 150 66 120 C66 154 92 182 128 182 Z" fill="#6f95b3" />
      <ellipse cx="104" cy="92" rx="24" ry="16" transform="rotate(-30 104 92)" fill="#c9dceb" />
      <circle cx="96" cy="86" r="6" fill="#ffffff" />
    </Art>
  );
}

export function MicroContaminantFoundArt(props) {
  return (
    <Art viewBox="0 0 256 171" {...props}>
      <path d="M50 70 L74 40 L90 52 L108 22 L122 44 L150 30 L150 58 L178 66 L160 88 L176 116 L146 118 L138 148 L114 130 L90 150 L84 122 L54 120 L66 96 Z" fill="#8a8f95" />
      <path d="M74 40 L90 52 L108 22 L122 44 L100 70 L80 62 Z M150 58 L178 66 L160 88 L130 84 Z" fill="#a9adb2" />
      <path d="M100 70 L130 84 L146 118 L114 130 L84 122 Z" fill="#6f747a" />
      <circle cx="160" cy="94" r="38" fill="#ffffff" />
      <circle cx="160" cy="94" r="32" fill="#1fae9b" />
      <path d="M144 94 L156 106 L178 82" stroke="#ffffff" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Art>
  );
}
