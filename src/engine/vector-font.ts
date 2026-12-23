interface VectorGlyph {
  width: number;
  paths: string[];
}

/**
 * Chamfered modernist geometric display glyphs (coordinate box: width x 56).
 * Renders identically across macOS, Windows, Linux, and mobile GitHub clients.
 */
const GLYPHS: Record<string, VectorGlyph> = {
  A: {
    width: 50,
    paths: ["M 4 52 L 21 4 L 29 4 L 46 52", "M 13 36 L 37 36"],
  },
  B: {
    width: 48,
    paths: [
      "M 6 52 L 6 4 L 35 4 L 43 11 L 43 21 L 35 27 L 6 27",
      "M 35 27 L 45 34 L 45 45 L 37 52 L 6 52",
    ],
  },
  E: {
    width: 44,
    paths: ["M 40 4 L 6 4 L 6 52 L 40 52", "M 6 28 L 34 28"],
  },
  I: {
    width: 28,
    paths: ["M 4 4 L 24 4", "M 14 4 L 14 52", "M 4 52 L 24 52"],
  },
  O: {
    width: 50,
    paths: ["M 12 4 L 38 4 L 46 12 L 46 44 L 38 52 L 12 52 L 4 44 L 4 12 Z"],
  },
  R: {
    width: 48,
    paths: [
      "M 6 52 L 6 4 L 37 4 L 45 12 L 45 23 L 37 30 L 6 30",
      "M 27 30 L 45 52",
    ],
  },
  S: {
    width: 48,
    paths: [
      "M 45 11 L 38 4 L 11 4 L 4 11 L 4 21 L 11 28 L 37 28 L 45 35 L 45 45 L 38 52 L 11 52 L 4 45",
    ],
  },
  T: {
    width: 46,
    paths: ["M 4 4 L 42 4", "M 23 4 L 23 52"],
  },
};

export interface KineticWordOptions {
  word: string;
  x: number;
  y: number;
  scale?: number;
  letterGap?: number;
  stroke: string;
  glowColor: string;
  laserColor: string;
  strokeWidth?: number;
  classPrefix: string;
  delayOffsetSec?: number;
}

/**
 * Renders a word as layered geometric vector typography:
 * 1. Offset atmospheric glow shadow
 * 2. Primary metallic/gradient architectural stroke
 * 3. Animated laser energy trace gliding smoothly along every glyph stroke
 */
export function renderKineticVectorWord({
  word,
  x,
  y,
  scale = 1,
  letterGap = 13,
  stroke,
  glowColor,
  laserColor,
  strokeWidth = 6.8,
  classPrefix,
  delayOffsetSec = 0,
}: KineticWordOptions): { styles: string; markup: string; totalWidth: number } {
  const styles = `
        @keyframes ${classPrefix}-laser {
          0% { stroke-dashoffset: 100; opacity: 0.15; }
          18% { opacity: 1; }
          72% { opacity: 0.95; }
          100% { stroke-dashoffset: -100; opacity: 0.15; }
        }
        .${classPrefix}-trace {
          stroke-dasharray: 28 72;
          animation: ${classPrefix}-laser 4.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }
      `;

  let cursor = 0;
  const groups: string[] = [];

  for (let i = 0; i < word.length; i++) {
    const ch = word[i]?.toUpperCase() ?? "";
    if (ch === " ") {
      cursor += 26;
      continue;
    }
    const glyph = GLYPHS[ch];
    if (!glyph) continue;

    const delay = (delayOffsetSec + i * 0.24).toFixed(2);
    const basePaths = glyph.paths
      .map(
        (d) => `
              <path d="${d}" fill="none" stroke="${glowColor}" stroke-opacity="0.34" stroke-width="${(strokeWidth + 4.5).toFixed(1)}" stroke-linecap="square" stroke-linejoin="miter" transform="translate(0, 2)" />
              <path d="${d}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="square" stroke-linejoin="miter" />
              <path d="${d}" pathLength="100" fill="none" stroke="${laserColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="miter" class="${classPrefix}-trace" style="animation-delay:${delay}s" />
            `,
      )
      .join("");

    groups.push(
      `<g transform="translate(${cursor.toFixed(1)}, 0)">${basePaths}</g>`,
    );
    cursor += glyph.width + letterGap;
  }

  const totalWidth = Math.max(0, (cursor - letterGap) * scale);
  const markup = `<g transform="translate(${x}, ${y}) scale(${scale})">${groups.join("\n")}</g>`;
  return { styles, markup, totalWidth };
}
