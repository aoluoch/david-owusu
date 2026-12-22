/**
 * Line-drawn globe, the site's recurring motif. An orthographic projection of
 * the latitude/longitude grid, with optional gold arcs reaching out from
 * southern Africa. Purely decorative.
 */

type Point = [lat: number, lon: number];

const CENTER: Point = [10, -12];
const rad = Math.PI / 180;

/** Project to a unit-100 disc; null when on the far side. */
function project([lat, lon]: Point, lift = 1): [number, number] | null {
  const [lat0, lon0] = CENTER;
  const p = lat * rad;
  const l = (lon - lon0) * rad;
  const facing =
    Math.sin(lat0 * rad) * Math.sin(p) +
    Math.cos(lat0 * rad) * Math.cos(p) * Math.cos(l);
  if (facing < 0) return null;
  return [
    100 * lift * Math.cos(p) * Math.sin(l),
    -100 *
      lift *
      (Math.cos(lat0 * rad) * Math.sin(p) -
        Math.sin(lat0 * rad) * Math.cos(p) * Math.cos(l)),
  ];
}

function toPath(points: ([number, number] | null)[]): string {
  let path = "";
  let drawing = false;
  for (const point of points) {
    if (point) {
      path += `${drawing ? "L" : "M"}${point[0].toFixed(2)} ${point[1].toFixed(2)}`;
    }
    drawing = Boolean(point);
  }
  return path;
}

function range(from: number, to: number, step: number): number[] {
  return Array.from(
    { length: Math.round((to - from) / step) + 1 },
    (_, i) => from + i * step,
  );
}

const GRID = [
  ...range(-75, 75, 15).map((lat) =>
    toPath(range(-180, 180, 4).map((lon) => project([lat, lon]))),
  ),
  ...range(-180, 165, 15).map((lon) =>
    toPath(range(-90, 90, 4).map((lat) => project([lat, lon]))),
  ),
].join("");

const ORIGIN: Point = [-26, 28];
const DESTINATIONS: Point[] = [
  [6, 0],
  [51, 0],
  [-23, -46],
];

/** Great-circle route, raised off the surface at its midpoint. */
function arc(from: Point, to: Point): string {
  const vector = ([lat, lon]: Point) => [
    Math.cos(lat * rad) * Math.cos(lon * rad),
    Math.cos(lat * rad) * Math.sin(lon * rad),
    Math.sin(lat * rad),
  ];
  const a = vector(from);
  const b = vector(to);
  const angle = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  return toPath(
    range(0, 1, 0.025).map((t) => {
      const [x, y, z] = a.map(
        (value, i) =>
          (Math.sin((1 - t) * angle) * value + Math.sin(t * angle) * b[i]) /
          Math.sin(angle),
      );
      return project(
        [Math.asin(z) / rad, Math.atan2(y, x) / rad],
        1 + 0.12 * Math.sin(Math.PI * t),
      );
    }),
  );
}

const ARCS = DESTINATIONS.map((to) => arc(ORIGIN, to));
const DOTS = [ORIGIN, ...DESTINATIONS]
  .map((point) => project(point))
  .filter((point) => point !== null);

interface GlobeProps {
  className?: string;
  arcs?: boolean;
}

export function Globe({ className, arcs = false }: GlobeProps) {
  return (
    <svg
      viewBox="-114 -114 228 228"
      fill="none"
      aria-hidden
      className={className}
    >
      <g stroke="currentColor" strokeWidth="0.3">
        <circle r="100" strokeWidth="0.5" />
        <path d={GRID} />
      </g>
      {arcs && (
        <g className="hidden text-gold lg:block" stroke="currentColor" strokeWidth="0.8">
          {ARCS.map((d) => (
            <path key={d} d={d} pathLength={1} className="globe-arc" />
          ))}
          {DOTS.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="1.6" fill="currentColor" stroke="none" />
          ))}
        </g>
      )}
    </svg>
  );
}
