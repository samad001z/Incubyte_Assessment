import { animate } from 'animejs';
import { useEffect, useRef } from 'react';

const CENTRE = 450;
const SWEEP_RADIUS = 52;
const SWEEP_LENGTH = 2 * Math.PI * SWEEP_RADIUS;

// Back to front. Rows grow, spread and lose light as they come towards the viewer.
const ROWS = [
  { y: 520, scale: 0.62, seats: 14, light: 0.95 },
  { y: 566, scale: 0.78, seats: 13, light: 0.75 },
  { y: 626, scale: 0.98, seats: 12, light: 0.55 },
  { y: 704, scale: 1.24, seats: 11, light: 0.36 },
  { y: 804, scale: 1.58, seats: 10, light: 0.2 },
];
const YOUR_SEAT = { row: 2, seat: 7 };

function motionAllowed() {
  return window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches ?? false;
}

/** A cinema seen from the back row. The film leader counts down while `rolling`. */
export function Auditorium({ rolling, className }: { rolling: boolean; className?: string }) {
  const light = useRef<SVGGElement>(null);
  const sweep = useRef<SVGCircleElement>(null);
  const count = useRef<SVGTextElement>(null);

  useEffect(() => {
    if (!motionAllowed()) return;
    const lampOn = animate(light.current!, { opacity: [0.15, 1], duration: 700, ease: 'outQuad' });
    return () => void lampOn.revert();
  }, []);

  useEffect(() => {
    if (!rolling || !motionAllowed()) return;
    let number = 3;
    const leader = animate(sweep.current!, {
      strokeDashoffset: [SWEEP_LENGTH, 0],
      duration: 1000,
      ease: 'linear',
      loop: true,
      onLoop: () => {
        number = number === 1 ? 3 : number - 1;
        count.current!.textContent = String(number);
      },
    });
    return () => {
      leader.revert();
      if (count.current) count.current.textContent = '3';
    };
  }, [rolling]);

  return (
    <svg viewBox="0 0 900 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="lamp" cx="50%" cy="50%" r="70%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e2d3b8" />
        </radialGradient>
        <linearGradient id="spill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4ecdc" stopOpacity="0.3" />
          <stop offset="1" stopColor="#f4ecdc" stopOpacity="0" />
        </linearGradient>
        <filter id="halo" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="38" />
        </filter>
        <clipPath id="screen">
          <path d="M130 130H770L738 452H162Z" />
        </clipPath>
        <g id="seat">
          <path d="M-31 78V24Q-31 0-9 0H9Q31 0 31 24V78Z" />
          <path d="M-38 78V42Q-38 36-34 36H-31V78ZM38 78V42Q38 36 34 36H31V78Z" />
        </g>
        <path id="rim" d="M-30 44V24Q-30 1-9 1H9Q30 1 30 24V44" fill="none" strokeWidth="2" />
      </defs>

      <g ref={light}>
        <path d="M130 130H770L738 452H162Z" fill="#f4ecdc" opacity="0.5" filter="url(#halo)" />
        <path d="M162 452H738L1000 900H-100Z" fill="url(#spill)" />
        <path d="M130 130H770L738 452H162Z" fill="url(#lamp)" />
        <g clipPath="url(#screen)" stroke="#1d1416" fill="none">
          <path d="M100 291H800M450 100V480" strokeWidth="2" opacity="0.55" />
          <circle
            ref={sweep}
            cx={CENTRE}
            cy="291"
            r={SWEEP_RADIUS}
            strokeWidth={SWEEP_RADIUS * 2}
            strokeDasharray={SWEEP_LENGTH}
            strokeDashoffset={SWEEP_LENGTH}
            opacity="0.22"
            transform={`rotate(-90 ${CENTRE} 291)`}
          />
          <circle cx={CENTRE} cy="291" r="122" strokeWidth="3" />
          <circle cx={CENTRE} cy="291" r="106" strokeWidth="3" />
        </g>
        <text
          ref={count}
          x={CENTRE}
          y="358"
          textAnchor="middle"
          fontSize="190"
          fill="#1d1416"
          className="font-poster"
        >
          3
        </text>
      </g>

      {ROWS.map((row, rowIndex) =>
        Array.from({ length: row.seats }, (_, seat) => {
          const x = CENTRE + (seat - (row.seats - 1) / 2) * 84 * row.scale;
          const isYours = rowIndex === YOUR_SEAT.row && seat === YOUR_SEAT.seat;
          return (
            <g key={`${rowIndex}-${seat}`} transform={`translate(${x} ${row.y}) scale(${row.scale})`}>
              <use href="#seat" fill={isYours ? '#c4122f' : '#1a1012'} stroke="#0f0a0b" />
              <use href="#rim" stroke="#f4ecdc" opacity={row.light} />
            </g>
          );
        }),
      )}
    </svg>
  );
}
