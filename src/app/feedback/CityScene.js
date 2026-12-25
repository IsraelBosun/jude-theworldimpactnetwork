// Night city that wakes up as the form is filled in.
// `level` runs from 0 (dark) to 1 (sun up, every window lit).

const GROUND = 300;

// [x, width, height]
const BACK = [[0, 46, 70], [52, 34, 104], [112, 40, 84], [170, 30, 116], [228, 44, 78], [300, 36, 98], [352, 48, 74]];
const FRONT = [[14, 40, 52], [62, 48, 78], [118, 32, 46], [156, 52, 88], [216, 36, 58], [260, 46, 72], [314, 34, 50], [354, 38, 82]];

const WINDOWS = FRONT.flatMap(([x, w, h], b) => {
  const cols = Math.floor((w - 6) / 9);
  const rows = Math.floor((h - 10) / 12);
  const left = x + (w - (cols * 9 - 4)) / 2;
  return Array.from({ length: cols * rows }, (_, i) => ({
    x: left + (i % cols) * 9,
    y: GROUND - h + 8 + Math.floor(i / cols) * 12,
    // Fixed pseudo-random point at which this window switches on.
    at: (((b + 3) * 31 + i * 47) % 97) / 97,
  }));
});

export default function CityScene({ level }) {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true" className="absolute bottom-0 inset-x-0 w-full h-auto">
      <defs>
        <radialGradient id="sun-glow">
          <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g
        className="transition-transform duration-1000 ease-out motion-reduce:transition-none"
        style={{ transform: `translateY(${(1 - level) * 130}px)` }}
      >
        <circle cx="286" cy="158" r="120" fill="url(#sun-glow)" />
        <circle cx="286" cy="158" r="44" fill="#D4AF37" />
      </g>

      {BACK.map(([x, w, h]) => (
        <rect key={x} x={x} y={GROUND - h} width={w} height={h} fill="#122B60" />
      ))}
      {FRONT.map(([x, w, h]) => (
        <rect key={x} x={x} y={GROUND - h} width={w} height={h} fill="#0A1B40" />
      ))}
      {WINDOWS.map((win, i) => (
        <rect
          key={i}
          x={win.x}
          y={win.y}
          width="5"
          height="6"
          className="transition-[fill] duration-700 motion-reduce:transition-none"
          fill={win.at < level ? "#F3D77A" : "#1B356F"}
        />
      ))}
    </svg>
  );
}
