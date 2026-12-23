export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export type Edge = readonly [number, number];

export interface Mesh3D {
  vertices: Vec3[];
  edges: Edge[];
}

export function createCubeMesh(): Mesh3D {
  const vertices: Vec3[] = [
    { x: -1, y: -1, z: -1 },
    { x: 1, y: -1, z: -1 },
    { x: 1, y: 1, z: -1 },
    { x: -1, y: 1, z: -1 },
    { x: -1, y: -1, z: 1 },
    { x: 1, y: -1, z: 1 },
    { x: 1, y: 1, z: 1 },
    { x: -1, y: 1, z: 1 },
  ];
  const edges: Edge[] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];
  return { vertices, edges };
}

export function createIcosahedronMesh(): Mesh3D {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw: [number, number, number][] = [
    [-1, phi, 0],
    [1, phi, 0],
    [-1, -phi, 0],
    [1, -phi, 0],
    [0, -1, phi],
    [0, 1, phi],
    [0, -1, -phi],
    [0, 1, -phi],
    [phi, 0, -1],
    [phi, 0, 1],
    [-phi, 0, -1],
    [-phi, 0, 1],
  ];
  const vertices: Vec3[] = raw.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return { x: x / len, y: y / len, z: z / len };
  });

  const edges: Edge[] = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const a = vertices[i]!;
      const b = vertices[j]!;
      const dist = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (dist < 1.12) {
        edges.push([i, j]);
      }
    }
  }
  return { vertices, edges };
}

function rotatePoint(v: Vec3, ax: number, ay: number, az: number): Vec3 {
  // Rotate X
  const cosX = Math.cos(ax);
  const sinX = Math.sin(ax);
  const y1 = v.y * cosX - v.z * sinX;
  const z1 = v.y * sinX + v.z * cosX;

  // Rotate Y
  const cosY = Math.cos(ay);
  const sinY = Math.sin(ay);
  const x2 = v.x * cosY + z1 * sinY;
  const z2 = -v.x * sinY + z1 * cosY;

  // Rotate Z
  const cosZ = Math.cos(az);
  const sinZ = Math.sin(az);
  return {
    x: x2 * cosZ - y1 * sinZ,
    y: x2 * sinZ + y1 * cosZ,
    z: z2,
  };
}

export interface Bake3DOptions {
  mesh: Mesh3D;
  cx: number;
  cy: number;
  scale: number;
  frames?: number;
  durationSec?: number;
  stroke: string;
  accentStroke?: string;
  nodeColor?: string;
  classPrefix: string;
}

/**
 * Runs real 3D rotation + perspective projection math and bakes a silky
 * multi-frame CSS-keyframe-animated wireframe directly into pure SVG.
 */
export function bakeWireframeSvg({
  mesh,
  cx,
  cy,
  scale,
  frames = 24,
  durationSec = 7.2,
  stroke,
  accentStroke,
  nodeColor,
  classPrefix,
}: Bake3DOptions): { styles: string; markup: string } {
  const stepPct = 100 / frames;
  const keyframes = `
        @keyframes ${classPrefix}-frame {
          0%, ${stepPct.toFixed(2)}% { opacity: 1; }
          ${(stepPct + 0.01).toFixed(2)}%, 100% { opacity: 0; }
        }
        .${classPrefix}-f {
          opacity: 0;
          animation: ${classPrefix}-frame ${durationSec}s steps(1, end) infinite;
        }
      `;

  const groups: string[] = [];
  const cameraDist = 3.4;

  for (let f = 0; f < frames; f++) {
    const t = f / frames;
    const ax = 0.45 + Math.sin(t * Math.PI * 2) * 0.35;
    const ay = t * Math.PI * 2;
    const az = 0.25 + Math.cos(t * Math.PI * 2) * 0.15;

    const projected = mesh.vertices.map((v) => {
      const r = rotatePoint(v, ax, ay, az);
      const perspective = cameraDist / (cameraDist - r.z);
      return {
        x: cx + r.x * scale * perspective,
        y: cy + r.y * scale * perspective,
        z: r.z,
      };
    });

    const lines = mesh.edges
      .map(([i, j], idx) => {
        const a = projected[i]!;
        const b = projected[j]!;
        const avgZ = (a.z + b.z) / 2;
        const opacity = (0.24 + ((avgZ + 1) / 2) * 0.72).toFixed(2);
        const color = accentStroke && idx % 5 === 0 ? accentStroke : stroke;
        const width = avgZ > 0.25 ? "1.35" : "0.85";
        return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}" />`;
      })
      .join("");

    const nodes = nodeColor
      ? projected
          .map((p) => {
            const r = p.z > 0 ? 2.2 : 1.3;
            const op = (0.3 + ((p.z + 1) / 2) * 0.7).toFixed(2);
            return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${nodeColor}" fill-opacity="${op}" />`;
          })
          .join("")
      : "";

    const delay = (-((frames - f) / frames) * durationSec).toFixed(3);
    groups.push(
      `<g class="${classPrefix}-f" style="animation-delay:${delay}s">${lines}${nodes}</g>`,
    );
  }

  return {
    styles: keyframes,
    markup: groups.join("\n"),
  };
}
