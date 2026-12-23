export interface IsoOrigin {
  ox: number;
  oy: number;
}

export interface Point2D {
  x: number;
  y: number;
}

const COS30 = 0.8660254;
const SIN30 = 0.5;

/** Projects 3D world coordinates (u = right-down, v = left-down, z = up) into 2D SVG space. */
export function iso(
  origin: IsoOrigin,
  u: number,
  v: number,
  z: number,
): Point2D {
  return {
    x: origin.ox + (u - v) * COS30,
    y: origin.oy + (u + v) * SIN30 - z,
  };
}

export function pts(points: Point2D[]): string {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

export function isoQuad(
  origin: IsoOrigin,
  corners: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ],
  attrs: string,
): string {
  const projected = corners.map(([u, v, z]) => iso(origin, u, v, z));
  return `<polygon points="${pts(projected)}" ${attrs} />`;
}

export interface IsoBoxSpec {
  u0: number;
  u1: number;
  v0: number;
  v1: number;
  z0: number;
  z1: number;
  topFill: string;
  leftFill: string;
  rightFill: string;
  stroke?: string;
  strokeWidth?: number;
  strokeOpacity?: number;
}

/**
 * Renders a mathematically exact 3-face visible isometric cuboid
 * (top face at z1, front-left face at v1, front-right face at u1).
 */
export function isoBox(origin: IsoOrigin, spec: IsoBoxSpec): string {
  const {
    u0,
    u1,
    v0,
    v1,
    z0,
    z1,
    topFill,
    leftFill,
    rightFill,
    stroke = "none",
    strokeWidth = 0.7,
    strokeOpacity = 0.65,
  } = spec;

  const p = (u: number, v: number, z: number) => iso(origin, u, v, z);

  // Top face (z = z1)
  const top = pts([p(u0, v0, z1), p(u1, v0, z1), p(u1, v1, z1), p(u0, v1, z1)]);
  // Front-left visible face (v = v1)
  const left = pts([
    p(u0, v1, z1),
    p(u1, v1, z1),
    p(u1, v1, z0),
    p(u0, v1, z0),
  ]);
  // Front-right visible face (u = u1)
  const right = pts([
    p(u1, v0, z1),
    p(u1, v1, z1),
    p(u1, v1, z0),
    p(u1, v0, z0),
  ]);

  const strokeAttr =
    stroke === "none"
      ? ""
      : `stroke="${stroke}" stroke-width="${strokeWidth}" stroke-opacity="${strokeOpacity}" stroke-linejoin="round"`;

  return `<g>
        <polygon points="${left}" fill="${leftFill}" ${strokeAttr} />
        <polygon points="${right}" fill="${rightFill}" ${strokeAttr} />
        <polygon points="${top}" fill="${topFill}" ${strokeAttr} />
      </g>`;
}

/** Projects an isometric ellipse ring sitting flat on plane z. */
export function isoFlatRing(
  origin: IsoOrigin,
  u: number,
  v: number,
  z: number,
  radius: number,
  attrs: string,
): string {
  const center = iso(origin, u, v, z);
  const rx = radius * 1.22;
  const ry = radius * 0.68;
  return `<ellipse cx="${center.x.toFixed(1)}" cy="${center.y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" ${attrs} />`;
}
