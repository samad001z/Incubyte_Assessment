// Decorative: each character's bits become bars, so every event code looks different. It is not scannable.
export function Barcode({ code, className }: { code: string; className?: string }) {
  const bits = [...code].map((char) => `1${char.charCodeAt(0).toString(2).padStart(7, '0')}0`).join('');

  return (
    <svg
      viewBox={`0 0 ${bits.length} 1`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {[...bits].map((bit, x) => bit === '1' && <rect key={x} x={x} width="1" height="1" />)}
    </svg>
  );
}
