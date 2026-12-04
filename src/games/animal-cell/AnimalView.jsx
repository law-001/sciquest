// Level 1's object view — the whole dog in a room, so the sliders show
// outside the microscope: the bowl fills with Glucose, the dog breathes faster
// with Oxygen, and it slows, sits and collapses as its cells run out of energy.
//
// Every sprite is an SVG symbol in public/games/animal-cell/art/, so the scene
// stays sharp at any size. The 320 x 220 viewBox holds the part that must
// always show (window, lens, dog, bowl). The wall and floor run far past it and the
// furniture stands just outside it, so a wider or taller stage shows more room
// instead of empty bands — a phone held upright crops to the middle.

import { LensCone } from '../plant-cell/ui/LensCone';
import { MagnifierLens } from '../plant-cell/ui/MagnifierLens';

import { AnimalCellView } from './AnimalCellView';

const ART = '/games/animal-cell/art';
const sprite = (sheet, id) => `${ART}/${sheet}.svg#${id}`;

const VIEW_W = 320;
const VIEW_H = 220;
// How far the wall and floor run past the viewBox on every side.
const BLEED = 2000;
const FLOOR_TOP = 170;
// Paws and the bowl stand here; furniture stands further back, by the wall.
const FLOOR_Y = 205;
const FURNITURE_Y = 180;
// Floor seams, spaced wider as the floor comes towards the viewer.
const SEAMS = [176, 184, 194, 207, 222, 240, 262, 288, 320, 360];

// dog.svg cells are 220 x 180 with the paws on y = 172. Mouth and nose are
// where food goes in and breath comes out, in cell units, per pose.
const DOG_CELL = { w: 220, h: 180, feet: 172 };
const DOG_SCALE = 0.64;
// Right of centre, so the lens has the left-hand wall.
const DOG_X = 190;
// `body` is where the lens's cone points: the middle of the body in that pose.
const DOG = {
  active: { word: 'trotting about, full of energy', mouth: [200, 58], nose: [212, 46], body: [110, 96] },
  idle: { word: 'standing calmly', mouth: [200, 58], nose: [212, 46], body: [110, 96] },
  tired: { word: 'sitting down, tired', mouth: [192, 102], nose: [207, 93], body: [112, 128] },
  collapsed: { word: 'lying down, out of energy', body: [90, 150] },
};

// The magnifying lens beside the dog shows one of its cells live, so the
// sliders change the whole animal and the inside of a cell in one picture.
// Scene units; it fills the left-hand wall, behind the dog's tail.
const LENS = { x: 72, y: 72, r: 64 };
// The cell's 320 x 220 viewBox drawn at this scale fits its membrane inside the lens.
const LENS_CELL_SCALE = 0.45;
// Where the lens moves to, and how much it grows, when it is clicked.
const LENS_ZOOM = { x: 160, y: 110, scale: 1.5 };

// bowl.svg cells are 120 x 80 with the base on y = 76.
const BOWL = { w: 120, h: 80, base: 76, scale: 0.42, x: 288 };

function dogStateFor({ health, energy, rate }) {
  if (health < 12) return 'collapsed';
  if (health < 40 || energy < 12) return 'tired';
  if (rate >= 0.9 && energy > 40) return 'active';
  return 'idle';
}

function Particles({ href, w, h, lane, count, duration, animate, opacity = 1 }) {
  if (!animate || count <= 0) return null;
  return (
    <g aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <use key={i} href={href} x={-w / 2} y={-h / 2} width={w} height={h} opacity={opacity}>
          <animateMotion path={lane} dur={`${duration}s`} begin={`${-(i * duration) / count}s`} repeatCount="indefinite" />
        </use>
      ))}
    </g>
  );
}

export function AnimalView({
  glucose,
  oxygen,
  rate,
  energy,
  health,
  reducedMotion = false,
  particleBudget = 2,
  title = 'The dog in the room',
}) {
  const animate = !reducedMotion;
  const count = (amount) => Math.min(particleBudget, Math.round(amount * particleBudget));

  const state = dogStateFor({ health, energy, rate });
  const dog = DOG[state];
  const dogW = DOG_CELL.w * DOG_SCALE;
  const dogH = DOG_CELL.h * DOG_SCALE;
  const dogLeft = DOG_X - dogW / 2;
  const dogTop = FLOOR_Y - DOG_CELL.feet * DOG_SCALE;
  const toPoint = ([x, y]) => [dogLeft + x * DOG_SCALE, dogTop + y * DOG_SCALE];
  const toScene = (cellPoint) => toPoint(cellPoint).join(' ');

  const bowl = glucose < 15 ? 'empty' : glucose < 60 ? 'half' : 'full';
  const bowlW = BOWL.w * BOWL.scale;
  const bowlH = BOWL.h * BOWL.scale;
  const bowlTop = FLOOR_Y - 19;

  const label = `${title}. The food bowl is ${bowl}. The dog is ${dog.word}, breathing ${oxygen < 15 ? 'barely at all' : oxygen < 60 ? 'gently' : 'deeply'}. A lens magnifies one of its cells, where the mitochondria release energy at ${Math.round(rate * 100)}%.`;

  return (
    <svg
      className="pc-cell"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="group"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <title>{label}</title>
      <defs>
        <radialGradient id="ac-room-light" cx="254" cy="60" r="190" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF7DE" />
          <stop offset="1" stopColor="#FFF7DE" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g aria-hidden="true">
        <rect x={-BLEED} y={-BLEED} width={VIEW_W + BLEED * 2} height={BLEED + FLOOR_TOP} fill="#F3E2BF" />
        <rect x={-BLEED} y={-BLEED} width={VIEW_W + BLEED * 2} height={BLEED + FLOOR_TOP} fill="url(#ac-room-light)" />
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
        <path d="M 222 171 L 288 171 L 340 400 L 240 400 Z" fill="#FFF7DE" opacity="0.4" />

        <use href={sprite('room', 'cabinet')} x="-104" y={FURNITURE_Y - 188 * 0.72} width={120 * 0.72} height={190 * 0.72} />
        <use href={sprite('room', 'desk')} x="334" y={FURNITURE_Y - 168 * 0.8} width={160 * 0.8} height={170 * 0.8} />
        <use href={sprite('room', 'window')} x="214" y="10" width="80" height="94" />

        <use
          href={sprite('bowl', `bowl-${bowl}`)}
          x={BOWL.x - bowlW / 2} y={FLOOR_Y - BOWL.base * BOWL.scale} width={bowlW} height={bowlH}
        />

        {/* Behind the dog, so the cone seems to come out of its body. */}
        <LensCone lens={LENS} target={toPoint(dog.body)} />
        <g>
          <use href={sprite('dog', `dog-${state}`)} x={dogLeft} y={dogTop} width={dogW} height={dogH} />
          {/* A small hop while trotting — transform only, and off with reduced motion. */}
          {animate && state === 'active' && (
            <animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" dur="0.5s" repeatCount="indefinite" />
          )}
        </g>
      </g>

      {state !== 'collapsed' && (
        <>
          {/* Kibble rises from the bowl to the dog's mouth. */}
          <Particles
            href={sprite('particles', 'particle-food')}
            w={7} h={7}
            lane={`M ${BOWL.x} ${bowlTop} Q ${BOWL.x - 8} 150 ${toScene(dog.mouth)}`}
            count={count((glucose / 100) * rate)} duration={1.8} animate={animate}
          />
          {/* Breath puffs leave the nose; more oxygen = faster breathing. */}
          <Particles
            href={sprite('particles', 'particle-breath')}
            w={13} h={9}
            lane={`M ${toScene(dog.nose)} l 46 -38`}
            count={count(oxygen / 100)} duration={2.8 - 1.6 * (oxygen / 100)} animate={animate} opacity={0.65}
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
        label="Zoom in on the dog's cell"
        reducedMotion={reducedMotion}
        renderCell={(placement) => (
          <AnimalCellView
            respiration={{ glucose, oxygen, rate }}
            health={health}
            reducedMotion={reducedMotion}
            particleBudget={particleBudget}
            title="One of the dog's cells, magnified"
            className={undefined}
            isFramed={false}
            {...placement}
          />
        )}
      />
    </svg>
  );
}
