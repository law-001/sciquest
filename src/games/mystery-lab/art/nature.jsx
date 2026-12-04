/* Nature pieces. The *Shape components are bare <g> groups in local coordinates
   (base of the object at 0,0 unless noted) so scenes can place and scale them with a
   transform; the *Art components wrap them as stand-alone sprites in the old PNG's box. */
import { Art } from "./Art.jsx";
import { GoldfishShape } from "./clues.jsx";

/* ----- Round leafy tree. Local box ≈ 256 × 256, base at (128, 236). ----- */
export function RoundTreeShape({ dark = "#3f7f60", light = "#82b26f", glint = "#97c483", trunk = "#a0603a", trunkShade = "#874d2b" }) {
  return (
    <g>
      <path d="M108 238 C114 202 112 180 98 162 L118 156 C126 168 130 176 132 182 C138 170 146 160 156 152 L172 160 C154 178 146 202 150 238 Z" fill={trunk} />
      <path d="M140 238 C138 206 146 184 162 166 L172 160 C154 178 146 202 150 238 Z" fill={trunkShade} />
      <g fill={dark}>
        <circle cx="188" cy="104" r="46" />
        <circle cx="204" cy="148" r="36" />
        <circle cx="160" cy="160" r="34" />
        <circle cx="96" cy="154" r="36" />
        <circle cx="60" cy="126" r="32" />
        <circle cx="122" cy="70" r="48" />
      </g>
      <g fill={light}>
        <circle cx="128" cy="70" r="46" />
        <circle cx="88" cy="104" r="40" />
        <circle cx="64" cy="134" r="26" />
        <circle cx="126" cy="122" r="40" />
        <circle cx="166" cy="102" r="36" />
        <circle cx="104" cy="144" r="26" />
      </g>
      <circle cx="112" cy="58" r="16" fill={glint} />
      <circle cx="80" cy="96" r="12" fill={glint} />
    </g>
  );
}

export function TreeArt(props) {
  return <Art viewBox="0 0 256 256" {...props}><RoundTreeShape /></Art>;
}

/* ----- Bare dead tree. Local box 256 × 256. ----- */
export function DeadTreeShape({ bark = "#8a6d5d", shade = "#6e5446" }) {
  return (
    <g>
      <path d="M78 238 C96 222 104 200 104 176 C88 170 72 160 60 148 L42 152 L56 138 C74 150 92 156 106 158 C108 140 106 124 100 110 C84 104 62 104 42 104 L14 102 L40 94 C62 94 82 96 98 98 C96 84 100 68 112 54 L118 26 L126 50 C118 68 114 84 118 100 C126 90 132 70 128 50 L142 16 L146 52 C144 76 138 92 132 104 C150 96 170 90 186 78 L208 60 L198 80 C182 96 160 108 146 116 C148 130 148 146 152 160 C166 152 184 142 194 134 L214 134 L198 146 C186 156 168 166 156 172 C156 196 166 218 186 238 Z" fill={bark} />
      <path d="M128 108 C136 140 140 190 186 238 L142 238 C138 200 134 150 128 108 Z" fill={shade} />
      <path d="M146 116 C160 108 178 96 190 86 L198 80 C182 96 160 108 146 116 Z M152 160 C166 152 184 142 194 134 L198 146 C186 156 168 166 156 172 Z" fill={shade} />
    </g>
  );
}

export function DeadTreeArt(props) {
  return <Art viewBox="0 0 256 256" {...props}><DeadTreeShape /></Art>;
}

/* ----- Three-lobed bush. Local box 256 × 256, base at y ≈ 222. ----- */
export function BushShape({ back = "#7cc243", front = "#8fd04f", leaf = "#3e8f3c" }) {
  const leafD = "M0 0 C-12 -30 -10 -60 0 -80 C10 -60 12 -30 0 0 Z";
  return (
    <g>
      <g fill={back}>
        <circle cx="138" cy="98" r="40" />
        <circle cx="106" cy="122" r="38" />
        <circle cx="172" cy="120" r="38" />
        <circle cx="138" cy="146" r="52" />
      </g>
      <path d="M62 218 C82 190 112 196 128 168 C144 196 176 190 198 218 Z" fill={leaf} />
      <g fill={leaf}>
        <path d={leafD} transform="translate(130 206)" />
        <path d={leafD} transform="translate(130 206) rotate(-34) scale(.8)" />
        <path d={leafD} transform="translate(130 206) rotate(34) scale(.8)" />
      </g>
      <g fill={front}>
        <circle cx="70" cy="170" r="34" />
        <circle cx="98" cy="150" r="32" />
        <circle cx="114" cy="182" r="28" />
        <circle cx="78" cy="196" r="26" />
        <circle cx="180" cy="160" r="34" />
        <circle cx="208" cy="176" r="30" />
        <circle cx="160" cy="188" r="28" />
        <circle cx="196" cy="200" r="24" />
      </g>
      <g fill={leaf}>
        <path d={leafD} transform="translate(84 214) rotate(-20) scale(.45)" />
        <path d={leafD} transform="translate(96 214) rotate(14) scale(.5)" />
        <path d={leafD} transform="translate(184 218) rotate(-14) scale(.5)" />
        <path d={leafD} transform="translate(198 218) rotate(22) scale(.42)" />
      </g>
      <path d="M56 220 H204" stroke={leaf} strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

export function BushArt(props) {
  return <Art viewBox="0 0 256 256" {...props}><BushShape /></Art>;
}

/* ----- Cattails. Local coords: base at (0,0), ~210 tall, ~190 wide. ----- */
export function CattailShape({ wilted = false, heads = 2 }) {
  const blade = wilted ? "#8c7a3a" : "#6f9a52";
  const bladeLight = wilted ? "#a89048" : "#8eb370";
  const stem = wilted ? "#6f5f2c" : "#5d8b45";
  const head = wilted ? "#7a4a2a" : "#a45a2c";
  const headLight = wilted ? "#8f5a34" : "#bd7340";
  return (
    <g>
      <path d="M-26 -190 L-26 -150" stroke={head} strokeWidth="6" strokeLinecap="round" />
      <path d="M-24 0 C-26 -60 -28 -110 -26 -150" stroke={stem} strokeWidth="7" fill="none" />
      <rect x="-42" y="-164" width="32" height="84" rx="16" fill={head} />
      <rect x="-37" y="-156" width="9" height="66" rx="4.5" fill={headLight} />
      {heads > 1 && (
        <g transform="rotate(9)">
          <path d="M38 -160 L38 -128" stroke={head} strokeWidth="6" strokeLinecap="round" />
          <path d="M34 0 C36 -50 38 -90 38 -128" stroke={stem} strokeWidth="7" fill="none" />
          <rect x="24" y="-140" width="28" height="70" rx="14" fill={head} />
          <rect x="28" y="-133" width="8" height="54" rx="4" fill={headLight} />
        </g>
      )}
      <g fill={blade}>
        <path d={wilted ? "M-4 0 C-30 -40 -70 -70 -96 -54 C-74 -60 -40 -40 8 0 Z" : "M-4 0 C-24 -36 -56 -62 -96 -70 C-48 -66 -18 -40 8 0 Z"} />
        <path d={wilted ? "M4 0 C30 -50 70 -80 96 -60 C66 -66 34 -44 14 0 Z" : "M4 0 C28 -40 60 -66 98 -74 C56 -64 30 -40 14 0 Z"} />
        <path d="M-10 0 C-24 -50 -20 -96 -6 -130 C-8 -90 -2 -50 4 0 Z" />
      </g>
      <g fill={bladeLight}>
        <path d={wilted ? "M-2 0 C-12 -40 -40 -84 -66 -96 C-50 -80 -24 -46 8 0 Z" : "M-2 0 C-10 -50 -30 -96 -58 -118 C-36 -90 -18 -50 8 0 Z"} />
        <path d={wilted ? "M2 0 C14 -50 40 -90 66 -100 C46 -80 26 -46 12 0 Z" : "M2 0 C12 -54 34 -100 62 -122 C42 -92 24 -50 12 0 Z"} />
        <path d="M0 0 C4 -60 12 -110 26 -150 C20 -104 16 -56 10 0 Z" />
      </g>
    </g>
  );
}

export function ReedsArt(props) {
  return <Art viewBox="0 0 256 256" {...props}><g transform="translate(130 236)"><CattailShape /></g></Art>;
}

/* ----- Five-petal flower. Local coords: centre at 0,0. ----- */
export function BlossomShape({ r = 22, petal = "#f8c630", petalShade = "#f2a91f", heart = "#f39c12", dots = "#fde047" }) {
  const d = r * 1.15;
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a, i) => {
        const rad = ((a - 90) * Math.PI) / 180;
        return <circle key={a} cx={Math.cos(rad) * d} cy={Math.sin(rad) * d} r={r} fill={i === 2 || i === 3 ? petalShade : petal} />;
      })}
      <circle r={r * 0.62} fill={heart} />
      {[0, 120, 240].map(a => {
        const rad = (a * Math.PI) / 180;
        return <circle key={a} cx={Math.cos(rad) * r * 0.28} cy={Math.sin(rad) * r * 0.28} r={r * 0.12} fill={dots} />;
      })}
    </g>
  );
}

export function FlowersArt(props) {
  const leaf = "M0 0 C-26 -2 -56 -18 -66 -40 C-38 -38 -14 -26 0 0 Z";
  return (
    <Art viewBox="0 0 256 256" {...props}>
      <g stroke="#4f9a3a" strokeWidth="8" fill="none" strokeLinecap="round">
        <path d="M128 238 C126 180 130 130 134 96" />
        <path d="M126 236 C116 200 92 162 68 132" />
        <path d="M130 236 C146 200 168 170 192 142" />
      </g>
      <path d={leaf} transform="translate(126 232)" fill="#3f8a35" />
      <path d={leaf} transform="translate(132 232) scale(-1 1)" fill="#4f9a3a" />
      <path d="M126 232 C104 226 84 214 72 200 C94 210 112 220 126 232 Z" fill="#5aa845" />
      <g transform="translate(134 72)"><BlossomShape r={24} /></g>
      <g transform="translate(66 128)"><BlossomShape r={18} /></g>
      <g transform="translate(194 140)"><BlossomShape r={18} /></g>
    </Art>
  );
}

/* ----- Faceted stones. Local box 256 × 171. ----- */
export function RockShape({ top = "#a9b0bb", front = "#8d95a2", side = "#737b89" }) {
  return (
    <g>
      <path d="M86 64 L112 32 L168 28 L190 62 L150 76 Z" fill={top} />
      <path d="M86 64 L150 76 L148 140 L80 140 L72 96 Z" fill={front} />
      <path d="M150 76 L190 62 L204 110 L186 140 L148 140 Z" fill={side} />
      <path d="M44 104 L64 80 L104 78 L122 98 L80 112 Z" fill={top} />
      <path d="M44 104 L80 112 L82 142 L52 142 Z" fill={front} />
      <path d="M80 112 L122 98 L124 132 L110 142 L82 142 Z" fill={side} />
      <path d="M152 112 L168 96 L198 98 L212 112 L180 120 Z" fill={top} />
      <path d="M152 112 L180 120 L180 144 L156 144 Z" fill={front} />
      <path d="M180 120 L212 112 L216 136 L204 144 L180 144 Z" fill={side} />
    </g>
  );
}

export function RockArt(props) {
  return <Art viewBox="0 0 256 171" {...props}><RockShape /></Art>;
}

/* Smooth boulder for painted scenes. Local coords: base centre at 0,0, ~120 × 60. */
export function BoulderShape({ fill = "#9a9a96", light = "#b5b4ae", dark = "#7c7b77", moss }) {
  return (
    <g>
      <path d="M-60 0 C-62 -30 -40 -56 -4 -58 C34 -60 60 -34 62 0 Z" fill={fill} />
      <path d="M-40 -30 C-30 -50 0 -56 24 -48 C4 -46 -20 -40 -40 -30 Z" fill={light} />
      <path d="M20 0 C40 -8 52 -22 56 -36 C62 -20 62 -8 62 0 Z" fill={dark} />
      {moss && <path d="M-50 -20 C-40 -36 -14 -44 6 -42 C-10 -34 -30 -26 -50 -20 Z" fill={moss} />}
    </g>
  );
}

/* ----- Wilted plant. Local box 256 × 256. ----- */
export function DeadPlantsArt(props) {
  const leaf = "M0 0 C-26 8 -32 40 -20 66 C-14 82 -4 96 0 110 C4 96 14 82 20 66 C32 40 26 8 0 0 Z";
  const leafAt = t => (
    <g transform={t}>
      <path d={leaf} fill="#c98d2a" />
      <path d="M0 0 C10 10 20 40 16 70 C12 86 4 98 0 110 C4 80 8 40 0 0 Z" fill="#b07420" />
      <path d="M0 18 C-4 44 -2 72 0 94" stroke="#7a4814" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <Art viewBox="0 0 256 256" {...props}>
      <g stroke="#6b3d1c" fill="none" strokeLinecap="round">
        <path d="M128 236 C124 180 126 110 146 50 C154 30 172 28 180 44" strokeWidth="11" />
        <path d="M124 230 C108 180 90 144 62 124 C50 116 42 120 40 128" strokeWidth="8" />
        <path d="M132 230 C150 184 170 156 198 144 C212 138 220 146 220 156" strokeWidth="8" />
      </g>
      {leafAt("translate(180 44) rotate(-6) scale(.95)")}
      {leafAt("translate(40 128) rotate(8) scale(.72)")}
      {leafAt("translate(220 154) rotate(-4) scale(.68)")}
      <rect x="118" y="226" width="20" height="14" rx="6" fill="#6b3d1c" />
    </Art>
  );
}

/* ----- Crushed can + stick. Local box 256 × 256. ----- */
export function DebrisArt(props) {
  return (
    <Art viewBox="0 0 256 256" {...props}>
      <path d="M22 142 L34 136 L104 172 L132 166 L178 198 L172 210 L124 180 L100 186 L28 152 Z" fill="#8a5232" />
      <path d="M100 178 L110 150 L118 152 L108 182 Z" fill="#8a5232" />
      <path d="M34 140 L104 176 L100 182 L30 148 Z" fill="#a8683f" />
      <path d="M58 96 C70 70 110 56 150 66 L204 100 C216 122 212 168 194 182 L150 198 C110 200 70 160 56 130 Z" fill="#a9adb2" />
      <path d="M58 96 C70 70 110 56 150 66 L130 96 L100 84 L80 110 Z" fill="#c8cbcf" />
      <path d="M130 96 L150 66 L204 100 L172 116 Z" fill="#b7bbc0" />
      <path d="M56 130 L80 110 L100 140 L84 164 C72 154 62 142 56 130 Z" fill="#8d9298" />
      <path d="M100 140 L130 96 L172 116 L150 150 Z" fill="#9aa0a6" />
      <path d="M84 164 L100 140 L150 150 L150 198 C120 200 100 184 84 164 Z" fill="#878c92" />
      <ellipse cx="194" cy="142" rx="28" ry="40" transform="rotate(-18 194 142)" fill="#c9ccd0" />
      <ellipse cx="194" cy="142" rx="21" ry="31" transform="rotate(-18 194 142)" fill="#8f949a" />
      <ellipse cx="196" cy="146" rx="12" ry="17" transform="rotate(-18 196 146)" fill="#5f646a" />
      <rect x="196" y="118" width="12" height="20" rx="6" transform="rotate(-18 202 128)" fill="#d5d8db" stroke="#8f949a" strokeWidth="2" />
    </Art>
  );
}

/* Map goldfish (256 × 171). */
export function FishArt(props) {
  return <Art viewBox="0 0 256 171" {...props}><g transform="translate(126 90) scale(.8)"><GoldfishShape /></g></Art>;
}

/* ----- Scene filler shapes ----- */

/* Conifer. Local: base of trunk at 0,0, ~100 tall. */
export function PineShape({ fill = "#2f6b55", shade = "#245846", trunk = "#6b4a2e" }) {
  return (
    <g>
      <rect x="-4" y="-18" width="8" height="18" fill={trunk} />
      <path d="M0 -100 L-14 -72 L-8 -72 L-24 -46 L-15 -46 L-32 -16 L32 -16 L15 -46 L24 -46 L8 -72 L14 -72 Z" fill={fill} />
      <path d="M0 -100 L14 -72 L8 -72 L24 -46 L15 -46 L32 -16 L4 -16 Z" fill={shade} />
    </g>
  );
}

/* Grass tuft. Local: base at 0,0, ~44 tall. */
export function GrassTuftShape({ fill = "#5f9a4a" }) {
  return <path d="M-18 0 C-14 -12 -12 -22 -16 -34 C-8 -24 -6 -12 -4 0 Z M-6 0 C-4 -18 0 -30 2 -44 C6 -30 6 -14 6 0 Z M4 0 C8 -12 12 -22 20 -30 C16 -18 14 -8 14 0 Z" fill={fill} />;
}

/* Puffy cloud. Local box ≈ 0..132 × 0..62, flat base at y 60. */
export function CloudShape({ fill = "#fffdf5", shade }) {
  return (
    <g>
      <path d="M20 60 C6 60 2 46 12 40 C8 24 28 16 40 26 C48 6 82 6 90 28 C102 18 124 28 118 44 C132 46 134 60 120 60 Z" fill={fill} />
      {shade && <path d="M14 52 C40 56 90 56 124 52 C126 58 122 60 120 60 L20 60 C14 60 12 56 14 52 Z" fill={shade} />}
    </g>
  );
}

/* Map ponds (512 × 341). */
const MAP_POND = "M60 120 C90 80 170 70 220 74 C260 50 330 52 360 70 C430 70 490 100 488 150 C500 200 460 250 380 262 C320 290 220 290 160 268 C90 270 30 230 34 180 C28 160 40 136 60 120 Z";

export function PondHealthyMapArt(props) {
  return (
    <Art viewBox="0 0 512 341" {...props}>
      <path d={MAP_POND} fill="#8fae5c" />
      <path d={MAP_POND} fill="#5aa9e6" transform="translate(28 18) scale(.89)" />
      <path d="M150 128 C166 120 184 122 196 132 M156 140 C168 134 180 136 188 142 M330 206 C346 198 366 200 378 210 M336 218 C348 212 360 214 368 220" stroke="#b6dbf6" strokeWidth="5" fill="none" strokeLinecap="round" />
    </Art>
  );
}

export function PondPollutedMapArt(props) {
  return (
    <Art viewBox="0 0 512 341" {...props}>
      <path d={MAP_POND} fill="#c99a3c" />
      <path d={MAP_POND} fill="#9c742d" transform="translate(20 13) scale(.92)" />
      <path d={MAP_POND} fill="#4d4337" transform="translate(30 20) scale(.88)" />
      <path d="M140 110 C200 96 300 100 380 120 C300 128 220 140 140 110 Z" fill="#574c3e" />
      <path d="M90 140 C100 120 130 116 150 128 C162 140 148 156 126 154 C108 160 84 156 90 140 Z" fill="#7f7c3d" />
      <circle cx="160" cy="152" r="9" fill="#7f7c3d" />
      <path d="M372 210 C384 196 410 196 418 208 C424 220 404 228 386 222 C376 222 368 218 372 210 Z" fill="#7f7c3d" />
      <circle cx="362" cy="226" r="5" fill="#7f7c3d" />
    </Art>
  );
}
