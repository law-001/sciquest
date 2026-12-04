/* Map landmarks — factory, lab tent, lab bench, evidence board. Each is 512 × 512 like the PNG it replaces. */
import { Art } from "./Art.jsx";

const BRICK = "#b65a3d";
const BRICK_SHADE = "#9c4a31";
const BRICK_DEEP = "#8e3a26";
const ROOF = "#4a4a50";
const ROOF_FACE = "#2f2f34";

export function FactoryShape() {
  return (
    <g>
      {/* chimneys */}
      <path d="M74 70 L126 70 L132 262 L68 262 Z" fill={BRICK} />
      <path d="M74 70 L94 70 L92 262 L68 262 Z" fill={BRICK_SHADE} />
      <rect x="70" y="54" width="60" height="22" rx="5" fill="#3b3b40" />
      <path d="M140 122 L182 122 L186 252 L136 252 Z" fill={BRICK} />
      <path d="M140 122 L156 122 L154 252 L136 252 Z" fill={BRICK_SHADE} />
      <rect x="136" y="104" width="50" height="20" rx="5" fill="#3b3b40" />
      {/* roof */}
      <path d="M48 282 L48 268 L204 200 L226 196 L226 240 L320 200 L342 196 L342 240 L438 200 L460 196 L460 268 Z" fill={ROOF} />
      <path d="M204 200 L226 196 L226 268 L204 268 Z M320 200 L342 196 L342 268 L320 268 Z M438 200 L460 196 L460 268 L438 268 Z" fill={ROOF_FACE} />
      {/* walls */}
      <path d="M48 280 L84 268 L84 440 L48 430 Z" fill={BRICK_SHADE} />
      <rect x="84" y="266" width="376" height="174" fill={BRICK} />
      <rect x="84" y="266" width="376" height="10" fill={BRICK_DEEP} opacity=".35" />
      {[108, 188, 268, 348].map(x => (
        <g key={x}>
          <rect x={x - 6} y="298" width="72" height="10" fill={BRICK_DEEP} />
          <rect x={x} y="306" width="60" height="64" fill={BRICK_DEEP} />
          <rect x={x + 5} y="311" width="50" height="54" fill="#f6c453" />
          <rect x={x + 5} y="311" width="50" height="22" fill="#fbd977" />
          <path d={`M${x + 30} 311 V365 M${x + 5} 338 H${x + 55}`} stroke={BRICK_DEEP} strokeWidth="5" />
          <rect x={x - 6} y="370" width="72" height="10" fill={BRICK_DEEP} />
        </g>
      ))}
      {/* downpipe */}
      <rect x="428" y="252" width="16" height="150" fill="#4a4a50" />
      <path d="M428 398 Q428 424 458 424 L470 424 L470 408 L458 408 Q444 408 444 398 Z" fill="#4a4a50" />
      <circle cx="470" cy="416" r="9" fill="#3b3b40" />
      <rect x="424" y="322" width="24" height="8" rx="3" fill="#3b3b40" />
      <rect x="424" y="386" width="24" height="8" rx="3" fill="#3b3b40" />
    </g>
  );
}

export function FactoryArt(props) {
  return <Art viewBox="0 0 512 512" {...props}><FactoryShape /></Art>;
}

export function LabTentArt(props) {
  return (
    <Art viewBox="0 0 512 512" {...props}>
      <rect x="232" y="48" width="12" height="62" rx="3" fill="#9b5a2e" />
      <path d="M244 56 L308 80 L244 100 Z" fill="#f6c544" />
      <path d="M244 56 L308 80 L244 78 Z" fill="#fbd96b" />
      <path d="M240 104 L384 198 L496 386 L384 440 Z" fill="#13867a" />
      <path d="M240 104 L22 384 L148 406 L340 440 L384 440 Z" fill="#22a99a" />
      <path d="M240 104 L120 254 L150 250 L246 120 Z" fill="#2cbcaa" />
      <path d="M228 200 L150 384 L294 396 L284 330 L242 192 Z" fill="#e2c88f" />
      <path d="M228 200 L214 352 L284 330 L242 192 Z" fill="#cdb179" />
      <path d="M150 384 L214 352 L284 330 L294 396 Z" fill="#f3dfae" />
      <path d="M232 196 L194 262 L154 330 L112 362 L72 412 L132 416 L152 384 L184 320 L218 250 Z" fill="#3cc9b5" />
      <path d="M246 196 L264 262 L284 330 L312 382 L298 434 L344 438 L332 362 L302 290 L264 220 Z" fill="#3cc9b5" />
      <path d="M232 196 L210 240 L176 300 L190 300 L222 236 Z M250 210 L272 280 L296 340 L308 340 L282 268 Z" fill="#5fdac7" />
      <rect x="96" y="314" width="52" height="24" rx="10" transform="rotate(-24 122 326)" fill="#13867a" />
      <rect x="282" y="322" width="52" height="24" rx="10" transform="rotate(18 308 334)" fill="#13867a" />
      <path d="M384 198 L440 290" stroke="#0f6f66" strokeWidth="6" strokeLinecap="round" />
    </Art>
  );
}

export function LabBenchArt(props) {
  return (
    <Art viewBox="0 0 512 512" {...props}>
      {/* legs + stretcher behind top */}
      <rect x="468" y="232" width="26" height="150" fill="#7d4824" />
      <path d="M86 340 L392 382 L392 398 L86 356 Z" fill="#8d5228" />
      <rect x="44" y="246" width="42" height="168" rx="4" fill="#9c5e2e" />
      <rect x="44" y="246" width="12" height="168" fill="#b3713b" />
      <rect x="388" y="286" width="42" height="176" rx="4" fill="#9c5e2e" />
      <rect x="388" y="286" width="12" height="176" fill="#b3713b" />
      <circle cx="66" cy="300" r="6" fill="#5b3418" />
      <circle cx="410" cy="342" r="6" fill="#5b3418" />
      {/* top */}
      <path d="M28 220 L110 178 L502 212 L432 262 Z" fill="#c07a3e" />
      <path d="M90 188 L476 222 M60 206 L450 242" stroke="#a8652f" strokeWidth="3" />
      <path d="M28 220 L432 262 L432 292 L28 250 Z" fill="#a3622f" />
      <path d="M432 262 L502 212 L502 240 L432 292 Z" fill="#8d5228" />
      {/* microscope */}
      <path d="M74 222 L160 212 L178 228 L92 240 Z" fill="#17787a" />
      <path d="M130 214 C152 182 150 140 120 120 L140 108 C178 140 174 192 152 216 Z" fill="#1f8a8a" />
      <rect x="84" y="150" width="70" height="12" rx="4" fill="#f3e7cc" />
      <g transform="rotate(-30 120 110)">
        <rect x="100" y="56" width="40" height="96" rx="10" fill="#1f8a8a" />
        <rect x="100" y="56" width="14" height="96" fill="#27a3a1" />
        <rect x="96" y="36" width="48" height="26" rx="8" fill="#f3e7cc" />
        <rect x="110" y="150" width="20" height="16" fill="#1c1410" />
      </g>
      <circle cx="146" cy="124" r="12" fill="#f3e7cc" />
      {/* jars */}
      {[[222, 140, 50, 76, "plant"], [278, 160, 46, 58, "rock"], [330, 178, 40, 44, "sprout"]].map(([x, y, w, h, kind]) => (
        <g key={kind}>
          <rect x={x} y={y} width={w} height={h} rx="10" fill="#f3e7cc" opacity=".95" />
          <rect x={x - 2} y={y - 12} width={w + 4} height="16" rx="5" fill="#f2b43c" />
          {kind === "plant" && <path d={`M${x + 25} ${y + h - 8} V${y + 22} M${x + 25} ${y + 46} C${x + 10} ${y + 42} ${x + 8} ${y + 30} ${x + 12} ${y + 24} C${x + 20} ${y + 28} ${x + 25} ${y + 36} ${x + 25} ${y + 46} M${x + 25} ${y + 38} C${x + 38} ${y + 34} ${x + 42} ${y + 22} ${x + 38} ${y + 16} C${x + 30} ${y + 20} ${x + 25} ${y + 28} ${x + 25} ${y + 38}`} fill="#5c9a4a" stroke="#4a8a3a" strokeWidth="3" />}
          {kind === "rock" && <path d={`M${x + 8} ${y + h - 6} C${x + 6} ${y + 30} ${x + 20} ${y + 22} ${x + 30} ${y + 26} C${x + 42} ${y + 30} ${x + 42} ${y + 46} ${x + 38} ${y + h - 6} Z`} fill="#8a7a6a" />}
          {kind === "sprout" && <path d={`M${x + 20} ${y + h - 4} V${y + 16} M${x + 20} ${y + 24} C${x + 10} ${y + 18} ${x + 8} ${y + 10} ${x + 14} ${y + 8} M${x + 20} ${y + 20} C${x + 30} ${y + 14} ${x + 32} ${y + 8} ${x + 28} ${y + 6}`} stroke="#5c9a4a" strokeWidth="4" fill="none" strokeLinecap="round" />}
        </g>
      ))}
      {/* tube rack */}
      <rect x="370" y="150" width="12" height="90" fill="#a3622f" />
      <rect x="466" y="150" width="12" height="96" fill="#8d5228" />
      <rect x="370" y="176" width="108" height="14" fill="#b3713b" />
      {[[392, "#2aa8a0"], [418, "#f2b43c"], [444, "#8fbf6a"]].map(([x, c]) => (
        <g key={x}>
          <rect x={x - 9} y="136" width="18" height="96" rx="9" fill="#fbf4e4" />
          <rect x={x - 6} y="186" width="12" height="42" rx="6" fill={c} />
        </g>
      ))}
      <rect x="370" y="210" width="108" height="16" fill="#a3622f" />
    </Art>
  );
}

export function EvidenceBoardArt(props) {
  const note = (x, y, w, h, rot, lines) => (
    <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x + 4} y={y + 5} width={w} height={h} rx="3" fill="#7a4a24" opacity=".25" />
      <rect x={x} y={y} width={w} height={h} rx="3" fill="#f3e6c7" />
      <path d={`M${x + w - 18} ${y + h} L${x + w} ${y + h - 18} L${x + w} ${y + h} Z`} fill="#dccaa0" />
      {lines && <path d={`M${x + 16} ${y + h * 0.45} H${x + w - 16} M${x + 16} ${y + h * 0.65} H${x + w - 28}`} stroke="#c9b48e" strokeWidth="5" strokeLinecap="round" />}
    </g>
  );
  return (
    <Art viewBox="0 0 512 512" {...props}>
      {/* feet */}
      <path d="M44 430 L122 380 L132 404 L60 446 Z" fill="#8e4c22" />
      <path d="M468 430 L390 380 L380 404 L452 446 Z" fill="#8e4c22" />
      <rect x="66" y="330" width="40" height="80" fill="#a35a2b" />
      <rect x="406" y="330" width="40" height="80" fill="#a35a2b" />
      {/* posts */}
      <rect x="62" y="62" width="42" height="300" rx="6" fill="#a35a2b" />
      <rect x="62" y="62" width="16" height="300" fill="#b96a35" />
      <rect x="408" y="62" width="42" height="300" rx="6" fill="#a35a2b" />
      <rect x="408" y="62" width="16" height="300" fill="#b96a35" />
      {/* board */}
      <rect x="96" y="114" width="320" height="222" fill="#c99558" />
      <rect x="96" y="114" width="320" height="10" fill="#b27e46" />
      <rect x="92" y="90" width="328" height="28" rx="4" fill="#b96a35" />
      <rect x="92" y="90" width="328" height="8" fill="#cf7f45" />
      <rect x="92" y="330" width="328" height="24" rx="4" fill="#a35a2b" />
      {note(116, 132, 96, 76, -4, false)}
      {note(108, 230, 88, 76, 3, true)}
      {note(212, 244, 84, 72, -3, true)}
      <g transform="rotate(5 356 214)">
        <rect x="308" y="166" width="96" height="104" rx="3" fill="#f3e6c7" />
        <rect x="318" y="176" width="76" height="70" fill="#3f8f86" />
        <path d="M340 236 C352 214 366 200 384 192 M352 222 C340 214 336 202 342 194 C352 200 356 212 352 222 Z M366 206 C364 194 372 186 382 186 C382 198 376 204 366 206 Z M358 214 C368 210 378 214 382 222 C372 226 362 222 358 214 Z" fill="#1f4f4a" stroke="#1f4f4a" strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M156 142 L256 248 L358 156 L156 142" stroke="#e0533d" strokeWidth="4" fill="none" strokeLinejoin="round" />
      {[[156, 142], [256, 248], [358, 156], [154, 240]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="11" fill="#e0533d" />
          <circle cx={x - 3} cy={y - 3} r="4" fill="#f3866f" />
        </g>
      ))}
    </Art>
  );
}
