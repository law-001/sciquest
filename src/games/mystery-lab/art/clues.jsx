/* Observation clues — redrawn from the clue-*.png set (flat fills, soft two-tone shading).
   Each viewBox matches the old PNG's pixel size, so anything sized for the PNG still fits. */
import { Art } from "./Art.jsx";

/* ----- Fish bodies (local coords: facing right, nose ≈ x 130, tail ≈ x -140) ----- */
export function DeadFishShape() {
  return (
    <g>
      <path d="M16 -42 C4 -62 -26 -78 -56 -72 C-44 -60 -42 -46 -44 -32 Z" fill="#e8bf98" />
      <path d="M-26 -40 C-34 -58 -50 -66 -64 -64 C-56 -54 -56 -42 -58 -30 Z" fill="#d9a67e" />
      <path d="M-24 38 C-32 58 -50 66 -62 64 C-52 54 -50 44 -50 34 Z" fill="#d9a67e" />
      <path d="M-88 0 L-140 -46 C-124 -14 -124 14 -140 46 Z" fill="#8c8b77" />
      <path d="M-88 0 L-128 -24 C-118 -6 -118 6 -128 24 Z" fill="#76765f" />
      <path d="M-98 0 C-70 -46 50 -60 116 -14 C132 -2 132 10 116 20 C50 52 -70 46 -98 0 Z" fill="#8f8e7a" />
      <path d="M-96 2 C-50 14 40 20 124 10 C112 24 50 50 -60 42 C-82 34 -94 14 -96 2 Z" fill="#ead9c2" />
      <path d="M-70 -18 C-30 -36 40 -40 80 -30 C40 -26 -20 -20 -70 -18 Z" fill="#a3a28c" />
      <path d="M52 -40 C78 -20 80 18 58 44 C70 42 84 30 92 16 C96 -4 84 -26 52 -40 Z" fill="#e3c4a2" />
      <path d="M34 12 C16 16 -2 28 -10 44 C10 46 26 34 34 12 Z" fill="#e8bf98" />
      <circle cx="88" cy="-4" r="14" fill="#ede4d3" />
      <path d="M81 -11 L95 3 M95 -11 L81 3" stroke="#3a342e" strokeWidth="4" strokeLinecap="round" />
      <path d="M118 2 L134 -5 L130 11 Z" fill="#4b4038" />
    </g>
  );
}

export function GoldfishShape() {
  return (
    <g>
      <path d="M-30 -40 C-20 -80 22 -86 42 -46 Z" fill="#ef5b1c" />
      <path d="M-12 -44 C-6 -68 14 -72 26 -48 Z" fill="#f58a20" />
      <path d="M-84 0 L-140 -52 C-126 -20 -126 20 -140 52 Z" fill="#f7931e" />
      <path d="M-84 0 L-140 -52 C-120 -40 -104 -24 -96 -8 Z" fill="#ef5b1c" />
      <path d="M-84 0 L-140 52 C-120 40 -104 24 -96 8 Z" fill="#ef5b1c" />
      <path d="M-30 36 C-34 62 -10 70 0 46 Z" fill="#ef5b1c" />
      <path d="M30 34 C32 58 54 62 60 40 Z" fill="#ef5b1c" />
      <path d="M-96 0 C-70 -50 60 -62 118 -10 C128 0 128 8 118 16 C60 54 -70 46 -96 0 Z" fill="#f8a325" />
      <path d="M-96 0 C-70 -50 60 -62 118 -10 C70 -26 0 -18 -96 0 Z" fill="#f06a1c" />
      <path d="M-60 18 C-10 34 60 30 104 12 C74 40 -20 46 -60 18 Z" fill="#fbbf45" />
      <path d="M40 4 C18 10 16 34 44 32 C58 28 62 14 40 4 Z" fill="#ef5b1c" />
      <circle cx="84" cy="-10" r="11" fill="#2b1a12" />
      <circle cx="88" cy="-14" r="3.6" fill="#fff" />
      <path d="M118 2 q8 2 4 8" stroke="#c2410c" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

export function DrainPipeArt(props) {
  const bolt = (x, y) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r="7" fill="#6f6f6f" />
      <circle cx={x - 2} cy={y - 2} r="3" fill="#a8a8a8" />
    </g>
  );
  return (
    <Art viewBox="0 0 450 512" {...props}>
      {/* wall plate */}
      <path d="M312 30 L360 8 L420 6 L446 44 L444 112 L432 168 L404 206 L346 210 L306 184 L298 112 Z" fill="#cfccc4" />
      <path d="M420 6 L446 44 L444 112 L432 168 L404 206 L380 208 L398 150 L404 60 Z" fill="#b3afa6" />
      <path d="M312 30 L360 8 L420 6 L446 44 L420 26 L364 26 Z" fill="#e4e2dc" />
      <path d="M432 118 L414 132 L420 150 L404 162 M330 196 L344 180 L338 166 M318 64 L332 72" stroke="#98948b" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* pipe */}
      <path d="M356 108 H262 A96 96 0 0 0 166 204 V228" fill="none" stroke="#c8461d" strokeWidth="104" />
      <path d="M346 140 H262 A66 66 0 0 0 196 206 V226" fill="none" stroke="#a83a17" strokeWidth="24" strokeLinecap="round" />
      <path d="M346 78 H262 A126 126 0 0 0 136 204 V214" fill="none" stroke="#e0612a" strokeWidth="22" strokeLinecap="round" />
      <path d="M318 72 H270" stroke="#f39a5a" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="306" cy="98" rx="20" ry="8" fill="#a33c16" opacity=".85" />
      <ellipse cx="330" cy="128" rx="13" ry="6" fill="#a33c16" opacity=".85" />
      <ellipse cx="214" cy="124" rx="10" ry="15" fill="#a33c16" opacity=".85" transform="rotate(35 214 124)" />
      <ellipse cx="150" cy="190" rx="8" ry="13" fill="#a33c16" opacity=".8" />
      <circle cx="286" cy="118" r="5" fill="#a33c16" opacity=".8" />
      {/* collars */}
      <rect x="252" y="50" width="20" height="116" rx="7" fill="#b3401b" />
      <rect x="256" y="50" width="6" height="116" fill="#cf5a2c" />
      <rect x="338" y="46" width="28" height="124" rx="10" fill="#b3401b" />
      <rect x="343" y="46" width="8" height="124" fill="#cf5a2c" />
      {[bolt(262, 62), bolt(262, 154), bolt(352, 60), bolt(352, 108), bolt(352, 156)]}
      {/* mouth */}
      <ellipse cx="166" cy="232" rx="66" ry="24" fill="#b13f1b" />
      <ellipse cx="166" cy="228" rx="66" ry="20" fill="#c9502a" />
      <ellipse cx="166" cy="232" rx="50" ry="15" fill="#2a1d17" />
      {[bolt(108, 236), bolt(224, 236), bolt(166, 252)]}
      {/* sludge */}
      <path d="M130 234 C142 262 120 300 132 340 C142 380 120 410 128 444 L200 444 C204 404 186 370 196 330 C206 292 198 262 206 234 Z" fill="#6e5944" />
      <path d="M152 248 C160 290 146 330 156 384 M184 252 C178 288 190 316 180 360" stroke="#8d7760" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M36 470 C56 442 88 430 110 434 C100 410 118 394 132 410 C144 396 186 396 198 410 C212 394 236 404 228 426 C252 420 292 440 304 470 C262 488 202 496 160 496 C110 496 58 490 36 470 Z" fill="#6e5944" />
      <path d="M86 462 C110 448 140 444 160 450 C190 440 230 446 262 462 C220 470 130 472 86 462 Z" fill="#8d7760" />
      <ellipse cx="44" cy="330" rx="13" ry="20" fill="#6e5944" transform="rotate(-30 44 330)" />
      <ellipse cx="262" cy="356" rx="13" ry="22" fill="#6e5944" transform="rotate(30 262 356)" />
      <ellipse cx="74" cy="392" rx="10" ry="8" fill="#6e5944" />
      <ellipse cx="286" cy="410" rx="9" ry="7" fill="#6e5944" />
      <ellipse cx="20" cy="414" rx="9" ry="7" fill="#6e5944" />
      <ellipse cx="232" cy="318" rx="7" ry="7" fill="#6e5944" />
      <ellipse cx="310" cy="448" rx="7" ry="5" fill="#6e5944" />
      <ellipse cx="40" cy="326" rx="4" ry="7" fill="#8d7760" transform="rotate(-30 40 326)" />
      <ellipse cx="258" cy="350" rx="4" ry="8" fill="#8d7760" transform="rotate(30 258 350)" />
    </Art>
  );
}

const WISP_FILL = "#c6df55";
const WISP_LIGHT = "#e6f27c";

export function ChemicalVaporArt(props) {
  return (
    <Art viewBox="0 0 506 512" {...props}>
      <g opacity=".95">
        {/* back wisps */}
        <path d="M150 108 C120 150 168 196 156 240 C146 280 118 300 132 350 C140 384 170 410 190 420 L226 420 C206 390 190 362 196 330 C204 290 214 258 196 214 C182 178 150 150 150 108 Z" fill={WISP_FILL} />
        <path d="M388 150 C350 170 366 214 350 248 C334 282 304 300 304 344 C304 380 316 404 326 420 L356 420 C348 392 348 362 360 334 C374 302 398 284 392 244 C388 214 372 190 388 150 Z" fill={WISP_FILL} />
        <path d="M162 150 C150 184 182 210 174 246 C170 230 158 200 162 150 Z" fill={WISP_LIGHT} />
        <path d="M376 196 C360 214 372 236 362 256 C376 242 384 220 376 196 Z" fill={WISP_LIGHT} />
        {/* centre wisp */}
        <path d="M266 22 C204 78 230 150 250 190 C270 232 214 290 224 360 C230 400 246 420 252 432 L304 432 C300 392 284 352 292 318 C302 272 334 230 302 170 C276 120 250 84 266 22 Z" fill="#cfe661" />
        <path d="M262 64 C240 110 262 150 274 176 C266 140 254 108 262 64 Z" fill={WISP_LIGHT} />
        <path d="M296 250 C276 286 270 330 280 380 C288 330 300 290 316 262 Z" fill={WISP_LIGHT} />
        {/* small wisp */}
        <path d="M224 258 C200 286 226 312 214 340 C204 364 214 392 230 410 L250 410 C236 380 240 350 248 330 C258 302 232 290 224 258 Z" fill={WISP_FILL} />
      </g>
      {/* ground cloud */}
      <g>
        <ellipse cx="160" cy="430" rx="44" ry="30" fill="#b9d64a" />
        <ellipse cx="356" cy="430" rx="40" ry="30" fill="#b9d64a" />
        <ellipse cx="232" cy="444" rx="80" ry="34" fill="#c3dc55" />
        <ellipse cx="300" cy="446" rx="70" ry="30" fill="#c3dc55" />
        <ellipse cx="200" cy="420" rx="40" ry="26" fill="#d2e76c" />
        <ellipse cx="300" cy="420" rx="44" ry="24" fill="#d2e76c" />
        <ellipse cx="250" cy="456" rx="90" ry="22" fill="#c9e05e" />
        <ellipse cx="180" cy="432" rx="16" ry="8" fill="#eef59a" />
        <ellipse cx="300" cy="426" rx="20" ry="8" fill="#eef59a" />
      </g>
      {/* bubbles */}
      {[[100, 236, 18], [338, 145, 15], [410, 292, 19]].map(([x, y, r]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill={WISP_FILL} />
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.32} fill="#eef59a" />
        </g>
      ))}
    </Art>
  );
}

export function DeadFishArt(props) {
  return (
    <Art viewBox="0 0 512 341" {...props}>
      <g fill="#3b2f22" opacity=".12">
        <ellipse cx="272" cy="150" rx="112" ry="9" />
        <ellipse cx="152" cy="266" rx="100" ry="8" />
        <ellipse cx="392" cy="296" rx="84" ry="8" />
      </g>
      <g transform="translate(272 100)"><DeadFishShape /></g>
      <g transform="translate(152 222) scale(-.9 .9)"><DeadFishShape /></g>
      <g transform="translate(398 238) rotate(-36) scale(.82)"><DeadFishShape /></g>
    </Art>
  );
}

const MURKY_PATH = "M40 128 C20 100 60 70 110 62 C150 30 230 40 260 52 C300 34 380 40 410 66 C470 70 505 110 490 142 C500 175 460 200 400 202 C360 228 280 222 240 210 C190 232 110 222 90 196 C40 190 20 160 40 128 Z";

export function MurkyWaterArt(props) {
  return (
    <Art viewBox="0 0 512 256" {...props}>
      {[[22, 104, 9, 5], [96, 50, 8, 5], [444, 60, 10, 6], [486, 186, 8, 5], [362, 226, 10, 4], [118, 228, 9, 4], [470, 92, 6, 4]].map(([x, y, rx, ry]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={rx} ry={ry} fill="#4b3a26" />
      ))}
      <path d={MURKY_PATH} fill="#4b3a26" />
      <path d={MURKY_PATH} fill="#5a4630" transform="translate(30 14) scale(.88)" />
      <path d="M128 120 C126 88 196 80 214 108 C230 134 196 154 176 140 C160 128 170 110 186 116" stroke="#7b6142" strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d="M300 96 C304 70 372 66 384 92 C394 116 362 126 348 114" stroke="#7b6142" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M268 170 C266 146 326 136 344 158 C356 176 330 188 316 178" stroke="#6c553a" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M70 152 C100 162 120 164 150 160 M300 194 C340 198 380 192 410 182 M380 70 C410 72 430 80 446 92" stroke="#9a7b56" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".55" />
      {[[82, 96], [128, 78], [232, 160], [290, 76], [446, 128], [458, 138], [250, 178], [96, 168]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="5.5" fill="#8a6b45" />
          <circle cx={x - 1.5} cy={y - 1.5} r="2" fill="#b08a5c" />
        </g>
      ))}
    </Art>
  );
}

export function HealthyFishArt(props) {
  return (
    <Art viewBox="0 0 512 341" {...props}>
      <g stroke="#8ecbf3" strokeLinecap="round" fill="none">
        <path d="M344 58 C392 52 428 84 406 118" strokeWidth="11" />
        <path d="M348 82 C376 80 392 96 380 112" strokeWidth="8" />
        <path d="M168 206 C120 210 94 238 118 264" strokeWidth="11" />
        <path d="M164 230 C140 234 132 248 144 260" strokeWidth="8" />
        <path d="M118 276 C146 288 182 286 202 278" strokeWidth="8" />
      </g>
      <g transform="translate(172 106) scale(.95)"><GoldfishShape /></g>
      <g transform="translate(344 214) scale(-.95 .95)"><GoldfishShape /></g>
    </Art>
  );
}

export function ClearWaterArt(props) {
  return (
    <Art viewBox="0 0 512 256" {...props}>
      <ellipse cx="256" cy="130" rx="230" ry="52" fill="none" stroke="#a9ddf7" strokeWidth="16" strokeDasharray="520 40 380 36" strokeLinecap="round" />
      <ellipse cx="256" cy="130" rx="150" ry="34" fill="#d9f2fc" opacity=".6" />
      <ellipse cx="256" cy="130" rx="150" ry="34" fill="none" stroke="#8fd0f2" strokeWidth="14" strokeDasharray="400 30 180 27" strokeLinecap="round" />
      <path d="M190 104 L266 100 M300 152 L350 148" stroke="#a9ddf7" strokeWidth="8" strokeLinecap="round" />
      {[[307, 117, 8], [330, 128, 5], [190, 152, 8], [168, 150, 4]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="#c7ecfb" stroke="#8fd0f2" strokeWidth="2.5" />
      ))}
      <path d="M156 94 L159 105 L170 108 L159 111 L156 122 L153 111 L142 108 L153 105 Z" fill="#ffffff" stroke="#cfeefb" strokeWidth="2" />
    </Art>
  );
}

/* Field thermometer on a stake. hot → red 34°C, otherwise blue 22°C. */
export function ThermometerClueArt({ hot = false, ...props }) {
  const fluid = hot ? "#e32b2b" : "#1f8ae8";
  const signEdge = hot ? "#c4936a" : "#1567b5";
  const bodyEdge = hot ? "#c79a68" : "#dba652";
  const top = hot ? 166 : 232;
  return (
    <Art viewBox="0 0 341 512" {...props}>
      <rect x="156" y="96" width="30" height="40" fill="#8a4b25" />
      <path d="M152 398 L190 398 L186 468 L171 494 L156 468 Z" fill="#9a5a2c" />
      <path d="M164 404 L162 462 M178 410 L176 470" stroke="#6f3b1c" strokeWidth="3" strokeLinecap="round" />
      {/* sign */}
      <rect x="94" y="24" width="152" height="80" rx="34" fill={signEdge} />
      <rect x="101" y="31" width="138" height="66" rx="28" fill={fluid} />
      <rect x="114" y="38" width="30" height="10" rx="5" fill="#ffffff" opacity=".45" />
      <text x="170" y="80" textAnchor="middle" fontFamily="'Trebuchet MS', 'Arial Rounded MT Bold', system-ui, sans-serif" fontWeight="900" fontSize="42" fill="#ffffff">
        {hot ? "34°C" : "22°C"}
      </text>
      {/* body */}
      <rect x="128" y="120" width="86" height="290" rx="43" fill={bodyEdge} />
      <rect x="136" y="128" width="70" height="274" rx="35" fill="#f8ecd2" />
      <rect x="160" y="140" width="22" height="226" rx="11" fill="#fdf7ec" stroke="#e4d6bf" strokeWidth="3" />
      <rect x="164" y={top} width="14" height={360 - top} rx="7" fill={fluid} />
      <circle cx="171" cy="368" r="26" fill="#fdf7ec" stroke="#e4d6bf" strokeWidth="3" />
      <circle cx="171" cy="368" r="20" fill={fluid} />
      <circle cx="164" cy="361" r="5" fill="#ffffff" opacity=".6" />
      <g stroke="#6d5a46" strokeWidth="4" strokeLinecap="round">
        {[176, 204, 232, 260, 288, 316].map((y, i) => (
          <g key={y}>
            <line x1={i % 2 ? 148 : 144} y1={y} x2="154" y2={y} />
            <line x1="188" y1={y} x2={i % 2 ? 194 : 198} y2={y} />
          </g>
        ))}
      </g>
    </Art>
  );
}
