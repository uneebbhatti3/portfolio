type Vector = [number, number, number];

interface ShapeDefinition {
  curve: (t: number) => Vector;
  tubeRadius: number;
}

export const shapeNames = ['trefoil', 'torus', 'eight'] as const;
export type ShapeName = (typeof shapeNames)[number];

export const shapeLabels: Record<ShapeName, string> = {
  trefoil: 'trefoil knot',
  torus: 'torus',
  eight: 'figure-eight knot',
};

// Every shape shares this grid, so a morph is a point-by-point blend.
// The figure-eight is the longest curve; fewer samples leave holes in it.
const CURVE_SAMPLES = 1024;
const TUBE_SAMPLES = 64;
export const pointCount = CURVE_SAMPLES * TUBE_SAMPLES;

const { sin, cos, PI, hypot } = Math;

const definitions: Record<ShapeName, ShapeDefinition> = {
  trefoil: {
    curve: (t) => [
      sin(t) + 2 * sin(2 * t),
      cos(t) - 2 * cos(2 * t),
      -sin(3 * t),
    ],
    tubeRadius: 0.5,
  },
  torus: {
    curve: (t) => [2.2 * cos(t), 2.2 * sin(t), 0],
    tubeRadius: 0.85,
  },
  eight: {
    curve: (t) => [
      (2 + cos(2 * t)) * cos(3 * t),
      (2 + cos(2 * t)) * sin(3 * t),
      sin(4 * t),
    ],
    tubeRadius: 0.42,
  },
};

export interface ShapeGeometry {
  positions: Float32Array;
  normals: Float32Array;
}

function normalize([x, y, z]: Vector): Vector {
  const length = hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

function cross(a: Vector, b: Vector): Vector {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

const ringAngles = Array.from(
  { length: TUBE_SAMPLES },
  (_, j) => (j / TUBE_SAMPLES) * 2 * PI,
);
const ringCos = ringAngles.map(cos);
const ringSin = ringAngles.map(sin);

function build({ curve, tubeRadius }: ShapeDefinition): ShapeGeometry {
  const positions = new Float32Array(pointCount * 3);
  const normals = new Float32Array(pointCount * 3);
  const step = 1e-3;
  let offset = 0;

  for (let i = 0; i < CURVE_SAMPLES; i++) {
    const t = (i / CURVE_SAMPLES) * 2 * PI;
    const before = curve(t - step);
    const center = curve(t);
    const after = curve(t + step);

    // Frenet frame from finite differences; none of these curves has a
    // straight stretch, so the normal is always defined.
    const tangent = normalize([
      after[0] - before[0],
      after[1] - before[1],
      after[2] - before[2],
    ]);
    const bend: Vector = [
      after[0] - 2 * center[0] + before[0],
      after[1] - 2 * center[1] + before[1],
      after[2] - 2 * center[2] + before[2],
    ];
    const binormal = normalize(cross(tangent, bend));
    const normal = cross(binormal, tangent);

    // Plain numbers: this runs 65,536 times while the page is starting.
    const [centerX, centerY, centerZ] = center;
    const [normalX, normalY, normalZ] = normal;
    const [binormalX, binormalY, binormalZ] = binormal;
    for (let j = 0; j < TUBE_SAMPLES; j++) {
      const across = ringCos[j];
      const up = ringSin[j];
      const x = normalX * across + binormalX * up;
      const y = normalY * across + binormalY * up;
      const z = normalZ * across + binormalZ * up;
      normals[offset] = x;
      normals[offset + 1] = y;
      normals[offset + 2] = z;
      positions[offset] = centerX + tubeRadius * x;
      positions[offset + 1] = centerY + tubeRadius * y;
      positions[offset + 2] = centerZ + tubeRadius * z;
      offset += 3;
    }
  }
  return { positions, normals };
}

const cache = new Map<ShapeName, ShapeGeometry>();

export function getShape(name: ShapeName): ShapeGeometry {
  let geometry = cache.get(name);
  if (!geometry) {
    geometry = build(definitions[name]);
    cache.set(name, geometry);
  }
  return geometry;
}
