import { useId } from 'react';

const STRIPS = 150;
const SHADOW = [26, 2, 7];
const VELVET = [168, 17, 42];

/** Where a thread of cloth hangs at `t`: 0 is the wall, 1 is the edge nearest the stage. */
function thread(t: number) {
  const top = t * 300;
  const tie = t * 84;
  const hem = t * 150;
  return { top, tie, hem, sweep: tie + (top - tie) * 0.12 };
}

function cloth(from: number, to: number) {
  const a = thread(from);
  const b = thread(to);
  return (
    `M${a.top} 0C${a.top} 190 ${a.sweep} 330 ${a.tie} 410C${a.tie} 480 ${a.hem} 520 ${a.hem} 640` +
    `H${b.hem}C${b.hem} 520 ${b.tie} 480 ${b.tie} 410C${b.sweep} 330 ${b.top} 190 ${b.top} 0Z`
  );
}

// Uneven folds: the wobble inside the wave keeps them from repeating like stripes.
const strips = Array.from({ length: STRIPS }, (_, index) => {
  const t = index / STRIPS;
  const fold = 0.5 + 0.5 * Math.sin(2 * Math.PI * (6 * t + 0.45 * Math.sin(5.3 * t + 1)));
  const crease = 0.5 + 0.5 * Math.sin(2 * Math.PI * (17 * t + 0.3));
  const light = (0.12 + 0.68 * fold ** 2 + 0.2 * crease * fold) * (0.5 + 0.5 * t);
  const colour = SHADOW.map((dark, channel) => Math.round(dark + (VELVET[channel] - dark) * light));
  return { d: cloth(t, t + 1.8 / STRIPS), fill: `rgb(${colour})` };
});

export function Curtain({ className }: { className?: string }) {
  const shade = useId();

  return (
    <svg viewBox="0 0 306 640" preserveAspectRatio="none" aria-hidden="true" className={className}>
      <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0f0a0b" stopOpacity="0.75" />
        <stop offset="0.35" stopColor="#0f0a0b" stopOpacity="0" />
        <stop offset="0.58" stopColor="#0f0a0b" stopOpacity="0.35" />
        <stop offset="0.66" stopColor="#0f0a0b" stopOpacity="0.6" />
        <stop offset="0.76" stopColor="#0f0a0b" stopOpacity="0.1" />
        <stop offset="1" stopColor="#0f0a0b" />
      </linearGradient>
      {strips.map((strip) => (
        <path key={strip.d} d={strip.d} fill={strip.fill} />
      ))}
      <path d={cloth(0, 1.012)} fill={`url(#${shade})`} />
      <path d="M0 392Q44 414 88 396V418Q44 436 0 414Z" fill="#5c0b1b" />
      <path d="M0 393Q44 415 88 397" fill="none" stroke="#c23a52" strokeWidth="1.5" />
    </svg>
  );
}
