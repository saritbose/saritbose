import { esc } from "./svg-primitives";

export interface AsciiPortraitOptions {
  x: number;
  y: number;
  cols?: number;
  rows?: number;
  frames?: number;
  durationSec?: number;
  fontSize?: number;
  lineHeight?: number;
  classPrefix: string;
}

const CHAR_RAMP = " .:-=+*#%@";

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function hash01(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

interface GlyphSample {
  ch: string;
  color: string;
}

/**
 * Evaluates a single physical-aspect-corrected cell (nx in [-1.81, 1.81], ny in [-1, 1])
 * for a hooded cyber-architect lit by cyan (left) and violet (right) studio rim lights.
 */
function sampleArchitectPixel(
  nx: number,
  ny: number,
  col: number,
  row: number,
  frame: number,
  frames: number,
): GlyphSample {
  const phase = (frame / frames) * Math.PI * 2;
  const breath = Math.sin(phase) * 0.024;
  const py = ny + breath;
  const ax = Math.abs(nx);

  // Subtle hood edge wind flutter
  const edgeWave =
    Math.sin(py * 7.5 - phase) * 0.02 * clamp01((py + 0.35) / 1.1);
  const absX = Math.abs(nx - edgeWave * 0.35);

  // 1. Hood outer geometry (py in [-0.86, 0.34])
  let inHood = false;
  let hoodDist = 0; // 0 at edge, >0 inside
  if (py >= -0.86 && py <= 0.34) {
    const t = clamp01((py + 0.86) / 1.2);
    // Pointed arch expanding cleanly around the temples, tapering slightly at the neck
    const arch = Math.sin(Math.pow(t, 0.68) * Math.PI * 0.86);
    const hoodHalfW = 0.09 + 0.49 * arch + (t > 0.65 ? (t - 0.65) * 0.16 : 0);
    hoodDist = hoodHalfW - absX;
    inHood = hoodDist > 0;
  }

  // 2. Inner hood shadow cavity (py in [-0.62, 0.25])
  let inCavity = false;
  let cavDist = 0;
  if (py >= -0.62 && py <= 0.25) {
    const tc = clamp01((py + 0.62) / 0.87);
    const cavHalfW = 0.33 * Math.sin(Math.pow(tc, 0.78) * Math.PI);
    cavDist = cavHalfW - absX;
    inCavity = cavDist > 0;
  }

  // 3. Shoulders & structured techwear jacket (py in [0.18, 1.05])
  let inTorso = false;
  let torsoDist = 0;
  if (py >= 0.18) {
    const tt = clamp01((py - 0.18) / 0.76);
    const shoulderHalfW = 0.44 + 0.66 * Math.pow(tt, 0.58);
    torsoDist = shoulderHalfW - absX;
    inTorso = torsoDist > 0;
  }

  // 4. Head silhouette inside hood cavity (py in [-0.46, 0.21])
  let inHead = false;
  if (inCavity && py >= -0.46 && py <= 0.21) {
    const th = clamp01((py + 0.46) / 0.67);
    const headHalfW =
      th < 0.55
        ? 0.23 * Math.sin((th / 0.55) * (Math.PI / 2))
        : 0.23 * (1 - Math.pow((th - 0.55) / 0.45, 1.35));
    inHead = absX < headHalfW;
  }

  // 5. Glowing wrap-around cyber-visor (py around -0.17)
  const isBlink = frame === 9;
  const visorCenterY = -0.165 + Math.max(0, 0.032 - absX * 0.24);
  const visorHalfH = isBlink ? 0.022 : 0.072;
  const inVisor =
    inHead && absX < 0.215 && Math.abs(py - visorCenterY) < visorHalfH;

  if (inVisor) {
    // Sweeping specular reflection highlight across the visor glass
    const glintX = -0.32 + (frame / frames) * 0.66;
    const glintDist = Math.abs(nx - glintX - (py - visorCenterY) * 0.7);
    const isGlint = glintDist < 0.055;

    // Twin eye cores behind the visor
    const eyeL = Math.hypot(nx + 0.095, (py - visorCenterY) * 1.5);
    const eyeR = Math.hypot(nx - 0.095, (py - visorCenterY) * 1.5);
    const inEye = !isBlink && (eyeL < 0.048 || eyeR < 0.048);

    if (isGlint) return { ch: "@", color: "#FFFFFF" };
    if (inEye) return { ch: "#", color: "#E0F2FE" };
    if (isBlink) return { ch: "=", color: "#7DD3FC" };
    return {
      ch: Math.abs(py - visorCenterY) < 0.035 ? "%" : "=",
      color: nx < 0 ? "#38BDF8" : "#60A5FA",
    };
  }

  // 6. Face inside hood (dark atmospheric shadow + subtle cyan visor uplight on jaw/nose)
  if (inHead) {
    const visorGlow =
      Math.exp(-Math.pow((py - (visorCenterY + 0.14)) * 6.5, 2)) *
      Math.exp(-Math.pow(absX * 5.2, 2));
    if (visorGlow > 0.48) return { ch: ":", color: "#38BDF8" };
    if (visorGlow > 0.24) return { ch: ".", color: "#1E3A5F" };
    // Deep recessed shadow inside hood
    return { ch: ".", color: "#0B1324" };
  }

  // 7. Hood cavity deep shadow behind head
  if (inCavity) {
    const innerRim = clamp01(1 - cavDist / 0.07);
    if (innerRim > 0.6) {
      return { ch: ":", color: nx < 0 ? "#0E4A6F" : "#3B1E6E" };
    }
    return { ch: " ", color: "#050814" };
  }

  // 8. Hood Cowl & Techwear Torso (sculpted fabric folds + dual cyan/violet studio rim lights)
  if (inHood || inTorso) {
    const edgeDist =
      inHood && inTorso
        ? Math.min(hoodDist, torsoDist)
        : inHood
          ? hoodDist
          : torsoDist;
    const rim = Math.exp(-Math.pow(edgeDist / 0.085, 2));
    const cavEdgeRim =
      inHood && py > -0.66 && py < 0.28
        ? Math.exp(-Math.pow((Math.abs(cavDist) + 0.01) / 0.065, 2))
        : 0;

    // Illuminated techwear collar / chest seam lines
    const isCenterSpine = inTorso && py > 0.36 && absX < 0.028;
    const isCollarTrim =
      inTorso &&
      py > 0.36 &&
      py < 0.62 &&
      Math.abs(absX - (0.18 + (py - 0.36) * 0.85)) < 0.026;
    const isShoulderStripe =
      inTorso &&
      py > 0.56 &&
      py < 0.88 &&
      Math.abs(absX - (0.58 + (py - 0.56) * 0.45)) < 0.028;

    if (isCenterSpine) {
      const pulse = 0.5 + 0.5 * Math.sin(py * 12 - phase * 2);
      return {
        ch: pulse > 0.5 ? "|" : ":",
        color: pulse > 0.65 ? "#38BDF8" : "#1D4ED8",
      };
    }

    if (isCollarTrim) {
      return {
        ch: "*",
        color: nx < 0 ? "#38BDF8" : "#C084FC",
      };
    }

    if (isShoulderStripe) {
      return { ch: "=", color: "#F59E0B" };
    }

    // Fabric drape fold shading
    const fold = 0.5 + 0.5 * Math.sin(absX * 19 + py * 6.5);
    const light = clamp01(0.16 + rim * 0.84 + cavEdgeRim * 0.52 + fold * 0.18);
    const charIdx = Math.min(
      CHAR_RAMP.length - 1,
      Math.max(1, Math.floor(light * CHAR_RAMP.length)),
    );
    const ch = CHAR_RAMP[charIdx] ?? "+";

    // Dual-key studio lighting: Left = Electric Cyan, Right = Hyper Violet
    if (rim > 0.58 || cavEdgeRim > 0.62) {
      return {
        ch,
        color: nx < -0.04 ? "#7DD3FC" : nx > 0.04 ? "#D8B4FE" : "#E0F2FE",
      };
    }
    if (light > 0.56) {
      return {
        ch,
        color: nx < 0 ? "#38BDF8" : "#A855F7",
      };
    }
    if (light > 0.36) {
      return {
        ch,
        color: nx < 0 ? "#1D4ED8" : "#6D28D9",
      };
    }
    return {
      ch,
      color: nx < 0 ? "#132445" : "#241744",
    };
  }

  // 9. Atmospheric Backdrop: Subtle Studio Halo + Drifting Cyber-Rain Columns
  const haloDist = Math.hypot(nx * 0.85, ny + 0.08);
  const halo = Math.exp(-Math.pow((haloDist - 0.72) * 2.8, 2));

  // Sparse falling code streams in left & right atmospheric wings
  if (ax > 0.58 && col % 3 === 1) {
    const colSeed = hash01(col, 13.7);
    const speed = colSeed > 0.5 ? 2 : 1;
    const headRow = (Math.floor(colSeed * 31) + frame * speed) % 31;
    const trail = (headRow - row + 31) % 31;

    if (trail === 0) {
      return {
        ch: colSeed > 0.65 ? "1" : "0",
        color: nx < 0 ? "#7DD3FC" : "#D8B4FE",
      };
    }
    if (trail > 0 && trail < 6) {
      const streamGlyphs = ["|", ":", ".", ".", "."];
      return {
        ch: streamGlyphs[trail - 1] ?? ".",
        color: nx < 0 ? "#1E4E79" : "#4C1D95",
      };
    }
  }

  // Subtle ambient halo dust
  if (halo > 0.55 && (col + row + frame) % 5 === 0) {
    return {
      ch: ".",
      color: nx < 0 ? "#163554" : "#311A5C",
    };
  }

  return { ch: " ", color: "#050814" };
}

/**
 * Compiles a dense 90x31 12-frame animated color ASCII portrait into pure SVG <text>/<tspan>.
 * Uses run-length color batching to keep SVG payload compact and GitHub-Camo friendly.
 */
export function bakeArchitectAsciiSvg({
  x,
  y,
  cols = 90,
  rows = 31,
  frames = 12,
  durationSec = 2.6,
  fontSize = 10.4,
  lineHeight = 10.0,
  classPrefix,
}: AsciiPortraitOptions): { styles: string; markup: string } {
  const stepPct = 100 / frames;
  const styles = `
    @keyframes ${classPrefix}-step {
      0%, ${stepPct.toFixed(2)}% { opacity: 1; }
      ${(stepPct + 0.01).toFixed(2)}%, 100% { opacity: 0; }
    }
    .${classPrefix}-fr {
      opacity: 0;
      animation: ${classPrefix}-step ${durationSec}s steps(1, end) infinite;
    }
  `;

  // Physical aspect ratio correction (monospace char advance ~0.6 * fontSize)
  const physW = cols * (fontSize * 0.6);
  const physH = rows * lineHeight;
  const aspectX = physW / physH;

  const frameGroups: string[] = [];

  for (let f = 0; f < frames; f++) {
    const rowNodes: string[] = [];

    for (let r = 0; r < rows; r++) {
      const ny = ((r + 0.5) / rows - 0.5) * 2;
      let runs = "";
      let activeColor = "";
      let buf = "";

      const flush = () => {
        if (!buf) return;
        if (buf.trim().length === 0) {
          runs += esc(buf);
        } else {
          runs += `<tspan fill="${activeColor}">${esc(buf)}</tspan>`;
        }
        buf = "";
      };

      for (let c = 0; c < cols; c++) {
        const nx = ((c + 0.5) / cols - 0.5) * 2 * aspectX;
        const sample = sampleArchitectPixel(nx, ny, c, r, f, frames);
        const keyColor = sample.ch === " " ? "__bg__" : sample.color;

        if (keyColor !== activeColor) {
          flush();
          activeColor = keyColor;
        }
        buf += sample.ch;
      }
      flush();

      const ly = y + r * lineHeight;
      rowNodes.push(
        `<text x="${x}" y="${ly.toFixed(1)}" font-size="${fontSize}" xml:space="preserve">${runs}</text>`,
      );
    }

    const delay = (-((frames - f) / frames) * durationSec).toFixed(3);
    frameGroups.push(
      `<g class="${classPrefix}-fr" style="animation-delay:${delay}s">${rowNodes.join("")}</g>`,
    );
  }

  return {
    styles,
    markup: frameGroups.join("\n"),
  };
}
