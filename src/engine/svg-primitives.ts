/** XML-safe text escaping for SVG nodes and attributes. */
export function esc(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export interface SvgDocOptions {
  width: number;
  height: number;
  title: string;
  defs?: string;
  styles?: string;
  body: string;
}

/** Wraps SVG fragments in a GitHub-sandbox-safe standalone SVG document. */
export function wrapSvg({
  width,
  height,
  title,
  defs = "",
  styles = "",
  body,
}: SvgDocOptions): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
  <title>${esc(title)}</title>
  <defs>
    ${defs}
  </defs>
  <style>
    text { font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    .sans { font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; }
    ${styles}
  </style>
  ${body}
</svg>`;
}

/** Crisp neon/LED glow filter. */
export function glowFilter(id: string, stdDeviation = 3.5): string {
  return `<filter id="${id}" x="-45%" y="-45%" width="190%" height="190%">
    <feGaussianBlur stdDeviation="${stdDeviation}" result="blur" />
    <feMerge>
      <feMergeNode in="blur" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>`;
}

/** Dual-stage cinematic volumetric bloom filter. */
export function studioBloomFilter(id: string, inner = 2.5, outer = 9): string {
  return `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="${inner}" result="b1" />
    <feGaussianBlur in="SourceGraphic" stdDeviation="${outer}" result="b2" />
    <feMerge>
      <feMergeNode in="b2" />
      <feMergeNode in="b1" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>`;
}

/** Soft studio drop shadow for elevated glass cards & floating holograms. */
export function dropShadowFilter(
  id: string,
  dy = 10,
  blur = 14,
  opacity = 0.55,
): string {
  return `<filter id="${id}" x="-30%" y="-30%" width="160%" height="170%">
    <feDropShadow dx="0" dy="${dy}" stdDeviation="${blur}" flood-color="#000000" flood-opacity="${opacity}" />
  </filter>`;
}

/** Subtle analog film grain shader using pure SVG feTurbulence. */
export function studioGrainFilter(id: string, opacity = 0.045): string {
  return `<filter id="${id}" x="0%" y="0%" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" result="noise" />
    <feColorMatrix type="saturate" values="0" in="noise" result="mono" />
    <feComponentTransfer in="mono">
      <feFuncA type="linear" slope="${opacity}" />
    </feComponentTransfer>
  </filter>`;
}

/** Reusable CRT scanline pattern. */
export function scanlinePattern(id: string, opacity = 0.14): string {
  return `<pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse">
    <rect width="4" height="1" fill="#000000" fill-opacity="${opacity}" />
  </pattern>`;
}

/** Reusable architectural grid pattern. */
export function gridPattern(
  id: string,
  size: number,
  stroke: string,
  opacity = 0.1,
): string {
  return `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
    <path d="M ${size} 0 L 0 0 0 ${size}" fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="0.75" />
  </pattern>`;
}

/** Reusable animated holographic light sheen gradient. */
export function sheenGradient(
  id: string,
  color = "#ffffff",
  peakOpacity = 0.2,
): string {
  return `<linearGradient id="${id}" x1="-60%" y1="0%" x2="40%" y2="100%">
    <stop offset="0%" stop-color="${color}" stop-opacity="0" />
    <stop offset="48%" stop-color="${color}" stop-opacity="${peakOpacity}" />
    <stop offset="52%" stop-color="${color}" stop-opacity="${peakOpacity}" />
    <stop offset="100%" stop-color="${color}" stop-opacity="0" />
    <animate attributeName="x1" values="-100%;160%" dur="4.2s" repeatCount="indefinite" />
    <animate attributeName="x2" values="0%;260%" dur="4.2s" repeatCount="indefinite" />
  </linearGradient>`;
}

/** Dual-harmonic oscilloscope waveform path. */
export function buildWavePath(
  xStart: number,
  yCenter: number,
  width: number,
  amplitude: number,
  cycles: number,
  phase: number,
  steps = 72,
): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = xStart + t * width;
    const envelope = Math.sin(t * Math.PI);
    const y =
      yCenter +
      Math.sin(t * cycles * Math.PI * 2 + phase) * amplitude * envelope +
      Math.cos(t * cycles * 1.8 * Math.PI * 2 - phase * 0.7) *
        (amplitude * 0.28) *
        envelope;
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

/** Chamfered sci-fi HUD polygon path. */
export function chamferRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  cut = 14,
): string {
  return `M ${x + cut} ${y} H ${x + w - cut} L ${x + w} ${y + cut} V ${y + h - cut} L ${x + w - cut} ${y + h} H ${x + cut} L ${x} ${y + h - cut} V ${y + cut} Z`;
}
