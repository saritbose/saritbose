import { esc } from "../engine/svg-primitives";
import { getTechIcon } from "../engine/tech-icons";
import type {
  CompiledAsset,
  CompiledTheme,
  ProfileConfig,
  ProjectSlot,
  RenderMode,
  TelemetrySnapshot,
  ThemeCompiler,
} from "../engine/types";

type ThemeTone = "dark" | "light";
type LinkKind = "linkedin" | "email" | "portfolio" | "repos";

interface Palette {
  tone: ThemeTone;
  canvas: string;
  glassTop: string;
  glassBottom: string;
  glassOpacityTop: number;
  glassOpacityBottom: number;
  glassNodeFill: string;
  glassNodeStroke: string;
  border: string;
  topRimStart: string;
  topRimMid: string;
  topRimEnd: string;
  hairline: string;
  chromeA: string;
  chromeB: string;
  apricot: string;
  coral: string;
  violet: string;
  emerald: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  pillBg: string;
  pillStroke: string;
  pillText: string;
  shadowColor: string;
  shadowOpacity: number;
  trackStroke: string;
  ringIdle: string;
  ringLow: string;
  ringMid: string;
  ringHigh: string;
  ringPeak: string;
}

const PALETTES: Record<ThemeTone, Palette> = {
  dark: {
    tone: "dark",
    canvas: "#0D1117",
    glassTop: "#191E34",
    glassBottom: "#101526",
    glassOpacityTop: 0.84,
    glassOpacityBottom: 0.92,
    glassNodeFill: "rgba(22, 27, 46, 0.78)",
    glassNodeStroke: "rgba(255, 255, 255, 0.18)",
    border: "rgba(255, 255, 255, 0.16)",
    topRimStart: "rgba(255, 255, 255, 0.10)",
    topRimMid: "rgba(255, 255, 255, 0.44)",
    topRimEnd: "rgba(253, 186, 116, 0.34)",
    hairline: "rgba(255, 255, 255, 0.11)",
    chromeA: "#E2E8F0",
    chromeB: "#FFFFFF",
    apricot: "#FDBA74",
    coral: "#F472B6",
    violet: "#C084FC",
    emerald: "#34D399",
    ink: "#FFF7ED",
    inkMuted: "#B7B1C7",
    inkSubtle: "#7F7A94",
    pillBg: "rgba(255, 255, 255, 0.06)",
    pillStroke: "rgba(255, 255, 255, 0.16)",
    pillText: "#E2E8F0",
    shadowColor: "#02040A",
    shadowOpacity: 0.48,
    trackStroke: "rgba(255, 255, 255, 0.08)",
    ringIdle: "rgba(255, 255, 255, 0.10)",
    ringLow: "#4E5B7D",
    ringMid: "#A78BFA",
    ringHigh: "#F472B6",
    ringPeak: "#FDBA74",
  },
  light: {
    tone: "light",
    canvas: "#FFFFFF",
    glassTop: "#FAF8F4",
    glassBottom: "#F2EFE8",
    glassOpacityTop: 0.96,
    glassOpacityBottom: 0.98,
    glassNodeFill: "rgba(248, 246, 241, 0.94)",
    glassNodeStroke: "#D8D3C8",
    border: "#D8D3C8",
    topRimStart: "rgba(255, 255, 255, 0.45)",
    topRimMid: "rgba(255, 255, 255, 0.98)",
    topRimEnd: "rgba(217, 93, 57, 0.25)",
    hairline: "rgba(20, 22, 29, 0.11)",
    chromeA: "#64748B",
    chromeB: "#94A3B8",
    apricot: "#C84B28",
    coral: "#BE185D",
    violet: "#6D28D9",
    emerald: "#059669",
    ink: "#14161D",
    inkMuted: "#525866",
    inkSubtle: "#757C8A",
    pillBg: "rgba(255, 255, 255, 0.78)",
    pillStroke: "rgba(20, 22, 29, 0.14)",
    pillText: "#282C38",
    shadowColor: "#121622",
    shadowOpacity: 0.08,
    trackStroke: "rgba(20, 22, 29, 0.09)",
    ringIdle: "rgba(20, 22, 29, 0.10)",
    ringLow: "#94A3B8",
    ringMid: "#7C3AED",
    ringHigh: "#BE185D",
    ringPeak: "#D95D39",
  },
};

function wrapSvgV7(
  width: number,
  height: number,
  title: string,
  defs: string,
  body: string,
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
  <title>${esc(title)}</title>
  <defs>
    ${defs}
  </defs>
  <style>
    text { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    .sans { font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; }
    .serif { font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; }
  </style>
  ${body}
</svg>`;
}

/** Word-wraps text cleanly to fit constrained SVG panel widths. */
function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length === maxLines - 1) {
        const rest = [w, ...words.slice(words.indexOf(w) + 1)].join(" ");
        current =
          rest.length > maxChars
            ? `${rest.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`
            : rest;
        break;
      }
      current = w;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

/** Better non-indexOf word wrapper to avoid duplicate word bugs. */
function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let idx = 0;

  while (idx < words.length && lines.length < maxLines) {
    const isLast = lines.length === maxLines - 1;
    let line = words[idx] ?? "";
    idx += 1;

    while (idx < words.length) {
      const next = words[idx] ?? "";
      const candidate = `${line} ${next}`;
      if (candidate.length <= maxChars) {
        line = candidate;
        idx += 1;
      } else if (isLast) {
        line =
          candidate.length > maxChars
            ? `${line.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`
            : candidate;
        idx = words.length;
        break;
      } else {
        break;
      }
    }

    if (isLast && idx < words.length && !line.endsWith("…")) {
      line =
        line.length >= maxChars
          ? `${line.slice(0, maxChars - 1).trimEnd()}…`
          : `${line}…`;
    }
    lines.push(line);
  }

  return lines.length > 0 ? lines : [text];
}

void wrapText;

interface GlassBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

function glassPanelDefs(
  p: Palette,
  prefix: string,
  w: number,
  h: number,
  bounds?: GlassBounds,
): string {
  const b = bounds ?? { x: 6, y: 6, w: w - 12, h: h - 12 };
  return `
    <linearGradient id="${prefix}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.glassTop}" stop-opacity="${p.glassOpacityTop}" />
      <stop offset="100%" stop-color="${p.glassBottom}" stop-opacity="${p.glassOpacityBottom}" />
    </linearGradient>
    <linearGradient id="${prefix}-rim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.topRimStart}" />
      <stop offset="38%" stop-color="${p.topRimMid}" />
      <stop offset="76%" stop-color="${p.topRimEnd}" />
      <stop offset="100%" stop-color="${p.topRimStart}" />
    </linearGradient>
    <radialGradient id="${prefix}-aura" cx="88%" cy="14%" r="65%">
      <stop offset="0%" stop-color="${p.apricot}" stop-opacity="${p.tone === "dark" ? 0.16 : 0.11}" />
      <stop offset="50%" stop-color="${p.violet}" stop-opacity="${p.tone === "dark" ? 0.08 : 0.06}" />
      <stop offset="100%" stop-color="${p.glassTop}" stop-opacity="0" />
    </radialGradient>
    <filter id="${prefix}-sh" x="-15%" y="-15%" width="130%" height="140%">
      <feDropShadow dx="0" dy="${p.tone === "dark" ? 8 : 5}" stdDeviation="${p.tone === "dark" ? 10 : 7}" flood-color="${p.shadowColor}" flood-opacity="${p.shadowOpacity}" />
    </filter>
    <clipPath id="${prefix}-clip">
      <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="16" />
    </clipPath>
  `;
}

function renderGlassPanelChrome(
  p: Palette,
  prefix: string,
  w: number,
  h: number,
  rx = 16,
  bounds?: GlassBounds,
): string {
  const b = bounds ?? { x: 6, y: 6, w: w - 12, h: h - 12 };
  return `
    <g filter="url(#${prefix}-sh)">
      <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${rx}" fill="url(#${prefix}-bg)" />
    </g>
    <g clip-path="url(#${prefix}-clip)">
      <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="url(#${prefix}-aura)" />
    </g>
    <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${rx}" fill="none" stroke="${p.border}" stroke-width="1" />
    <line x1="${b.x + rx}" y1="${b.y + 0.75}" x2="${b.x + b.w - rx}" y2="${b.y + 0.75}" stroke="url(#${prefix}-rim)" stroke-width="1.25" stroke-linecap="round" />
  `;
}

/** Harmonizes raw SVG tech icons so Next.js, Vercel, TS, etc. stay sharp on light alabaster glass too. */
function renderTechIconMarkup(name: string, p: Palette): string {
  const key = name.trim().toLowerCase();
  if (p.tone === "light") {
    if (key === "next.js") {
      return `
        <circle cx="12" cy="12" r="9.5" fill="#14161D" stroke="#334155" stroke-width="1.2" />
        <path d="M 8.2 16.5 V 7.8 L 16.8 18.2" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        <line x1="15.8" y1="7.8" x2="15.8" y2="13.2" stroke="#CBD5E1" stroke-width="1.8" stroke-linecap="round" />
      `;
    }
    if (key === "vercel / cloud") {
      return `
        <polygon points="12,4.4 20.4,19 3.6,19" fill="#14161D" />
        <polyline points="5.6,18.1 12,6.8 18.4,18.1" fill="none" stroke="#D95D39" stroke-width="0.95" opacity="0.7" />
      `;
    }
    if (key === "typescript") {
      return `
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#3178C6" />
        <path d="M 5.8 10.5 H 12.2 M 9 10.5 V 18.2" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="square" />
        <path d="M 18.2 11.4 C 17.5 10.6 16.5 10.4 15.4 10.6 C 14.3 10.8 13.7 11.5 13.7 12.3 C 13.7 13.2 14.4 13.7 15.8 14.1 C 17.4 14.5 18.4 15.1 18.4 16.3 C 18.4 17.5 17.3 18.3 15.8 18.3 C 14.5 18.3 13.6 17.8 13.1 17.1" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" />
      `;
    }
    if (key === "react") {
      return `
        <circle cx="12" cy="12" r="2.2" fill="#0284C7" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.7" fill="none" stroke="#0284C7" stroke-width="1.45" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.7" fill="none" stroke="#0284C7" stroke-width="1.45" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.7" fill="none" stroke="#0284C7" stroke-width="1.45" transform="rotate(120 12 12)" />
      `;
    }
    if (key === "tailwind css") {
      return `
        <path d="M 7.2 10.6 C 8 7.8 9.8 6.4 12.4 6.4 C 15.6 6.4 16.2 8.8 17.9 9.2 C 19.1 9.5 20.1 9.1 21 7.9 C 20.2 10.7 18.4 12.1 15.8 12.1 C 12.6 12.1 12 9.7 10.3 9.3 C 9.1 9 8.1 9.4 7.2 10.6 Z" fill="#0284C7" />
        <path d="M 3 16 C 3.8 13.2 5.6 11.8 8.2 11.8 C 11.4 11.8 12 14.2 13.7 14.6 C 14.9 14.9 15.9 14.5 16.8 13.3 C 16 16.1 14.2 17.5 11.6 17.5 C 8.4 17.5 7.8 15.1 6.1 14.7 C 4.9 14.4 3.9 14.8 3 16 Z" fill="#0EA5E9" />
      `;
    }
    if (key === "node.js") {
      return `
        <polygon points="12,2.4 20.3,7.2 20.3,16.8 12,21.6 3.7,16.8 3.7,7.2" fill="#16A34A" fill-opacity="0.16" stroke="#15803D" stroke-width="1.5" stroke-linejoin="round" />
        <circle cx="12" cy="12" r="2.2" fill="#15803D" />
      `;
    }
    if (key === "postgresql") {
      return `
        <ellipse cx="12" cy="6.4" rx="7.6" ry="3.1" fill="#2563EB" fill-opacity="0.18" stroke="#1D4ED8" stroke-width="1.5" />
        <path d="M 4.4 6.4 V 17.6 C 4.4 19.3 7.8 20.7 12 20.7 C 16.2 20.7 19.6 19.3 19.6 17.6 V 6.4" fill="none" stroke="#1D4ED8" stroke-width="1.5" />
        <path d="M 4.4 12 C 4.4 13.7 7.8 15.1 12 15.1 C 16.2 15.1 19.6 13.7 19.6 12" fill="none" stroke="#2563EB" stroke-width="1.3" />
      `;
    }
    if (key === "python") {
      return `
        <path d="M 12 3.2 C 8.4 3.2 8.7 4.8 8.7 4.8 V 7.2 H 13.2 V 8.2 H 6.8 C 6.8 8.2 4 7.9 4 11.8 C 4 15.7 6.5 15.5 6.5 15.5 H 8 V 13.5 C 8 13.5 7.9 11 10.5 11 H 14.3 C 14.3 11 16.5 11 16.5 8.8 V 5.4 C 16.5 5.4 16.8 3.2 12 3.2 Z" fill="#2563EB" />
        <path d="M 12 20.8 C 15.6 20.8 15.3 19.2 15.3 19.2 V 16.8 H 10.8 V 15.8 H 17.2 C 17.2 15.8 20 16.1 20 12.2 C 20 8.3 17.5 8.5 17.5 8.5 H 16 V 10.5 C 16 10.5 16.1 13 13.5 13 H 9.7 C 9.7 13 7.5 13 7.5 15.2 V 18.6 C 7.5 18.6 7.2 20.8 12 20.8 Z" fill="#D97706" />
      `;
    }
    if (key === "system design") {
      return `
        <rect x="8.5" y="3.2" width="7" height="4.8" rx="1.4" fill="#D97706" fill-opacity="0.22" stroke="#B45309" stroke-width="1.4" />
        <rect x="3" y="15.8" width="5.2" height="4.8" rx="1.2" fill="#D97706" fill-opacity="0.16" stroke="#B45309" stroke-width="1.3" />
        <rect x="9.4" y="15.8" width="5.2" height="4.8" rx="1.2" fill="#D97706" fill-opacity="0.16" stroke="#B45309" stroke-width="1.3" />
        <rect x="15.8" y="15.8" width="5.2" height="4.8" rx="1.2" fill="#D97706" fill-opacity="0.16" stroke="#B45309" stroke-width="1.3" />
        <path d="M 12 8 V 12 M 5.6 15.8 V 12 H 18.4 V 15.8 M 12 12 V 15.8" fill="none" stroke="#92400E" stroke-width="1.3" />
      `;
    }
    if (key === "llm / rag") {
      return `
        <path d="M 12 3.2 L 13.9 9.4 L 20.2 11.4 L 13.9 13.4 L 12 19.6 L 10.1 13.4 L 3.8 11.4 L 10.1 9.4 Z" fill="#7C3AED" fill-opacity="0.22" stroke="#6D28D9" stroke-width="1.4" stroke-linejoin="round" />
        <circle cx="18.2" cy="5.6" r="1.4" fill="#C84B28" />
        <circle cx="5.8" cy="17.8" r="1.2" fill="#6D28D9" />
      `;
    }
    if (key === "pgvector") {
      return `
        <polygon points="12,3.4 19.6,7.6 19.6,16.4 12,20.6 4.4,16.4 4.4,7.6" fill="#7C3AED" fill-opacity="0.14" stroke="#6D28D9" stroke-width="1.4" stroke-linejoin="round" />
        <line x1="8" y1="15.2" x2="16.4" y2="7.2" stroke="#C84B28" stroke-width="1.8" stroke-linecap="round" />
        <circle cx="16.4" cy="7.2" r="1.5" fill="#14161D" />
      `;
    }
    if (key === "docker") {
      return `
        <rect x="5.4" y="9.2" width="2.8" height="2.4" rx="0.4" fill="#0284C7" />
        <rect x="8.8" y="9.2" width="2.8" height="2.4" rx="0.4" fill="#0369A1" />
        <rect x="12.2" y="9.2" width="2.8" height="2.4" rx="0.4" fill="#0284C7" />
        <rect x="8.8" y="6.2" width="2.8" height="2.4" rx="0.4" fill="#0369A1" />
        <rect x="12.2" y="6.2" width="2.8" height="2.4" rx="0.4" fill="#0284C7" />
        <path d="M 3.2 13 H 18.4 C 19.6 13 20.6 12.3 21.1 11.4 C 21.4 13.6 20.1 18.6 12.2 18.6 C 6.4 18.6 3.5 16.4 3.2 13 Z" fill="#0284C7" fill-opacity="0.22" stroke="#0369A1" stroke-width="1.4" stroke-linejoin="round" />
      `;
    }
    if (key === "github actions") {
      return `
        <circle cx="12" cy="12" r="9" fill="#4F46E5" fill-opacity="0.14" stroke="#4338CA" stroke-width="1.5" stroke-dasharray="38 10" />
        <polygon points="10,8.2 16.6,12 10,15.8" fill="#4338CA" />
        <circle cx="18.6" cy="6.6" r="1.7" fill="#C84B28" />
      `;
    }
    if (key === "linux / git") {
      return `
        <circle cx="7.5" cy="6.2" r="2.2" fill="#C84B28" />
        <circle cx="7.5" cy="17.8" r="2.2" fill="#C84B28" />
        <circle cx="16.8" cy="10.2" r="2.2" fill="#D95D39" />
        <path d="M 7.5 8.4 V 15.6 M 7.5 14 C 7.5 11.6 16.8 12.6 16.8 12.4" fill="none" stroke="#C84B28" stroke-width="1.7" stroke-linecap="round" />
      `;
    }
  }
  return getTechIcon(name).markup;
}

// ============================================================================
// ROW 2A — EDITORIAL MANIFESTO & 4-COL TELEMETRY (610 x 248, width="60.4%")
// ============================================================================

function renderManifestoPanel(
  telemetry: TelemetrySnapshot,
  mode: RenderMode,
  p: Palette,
): string {
  const W = 610;
  const H = 248;
  const bounds: GlassBounds = { x: 2, y: 4, w: 600, h: 240 };
  const prefix = `mn-${p.tone}`;
  const modeLabel = mode === "endgame" ? "ENDGAME 99" : "LIVE HONEST";
  const pillX = 174;
  const pillW = mode === "endgame" ? 98 : 104;
  const metrics = [
    { label: "COMMITS", value: telemetry.commitsYear.toLocaleString("en-US") },
    { label: "STREAK", value: `${telemetry.currentStreak}d` },
    { label: "STARS", value: telemetry.totalStars.toLocaleString("en-US") },
    { label: "MERGED PRS", value: String(telemetry.mergedPRs) },
  ];

  const metricsMarkup = metrics
    .map((m, i) => {
      const mx = 28 + i * 138;
      const divider =
        i > 0
          ? `<line x1="${mx - 18}" y1="178" x2="${mx - 18}" y2="222" stroke="${p.hairline}" stroke-width="1" />`
          : "";
      return `
        ${divider}
        <text x="${mx}" y="194" fill="${p.inkMuted}" font-size="9.5" font-weight="600" letter-spacing="0.16em">${esc(m.label)}</text>
        <text x="${mx}" y="222" class="serif" fill="${p.ink}" font-size="25" font-weight="700" letter-spacing="0.02em">${esc(m.value)}</text>
      `;
    })
    .join("");

  const defs = `
    ${glassPanelDefs(p, prefix, W, H, bounds)}
    <linearGradient id="${prefix}-accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.apricot}" />
      <stop offset="55%" stop-color="${p.coral}" />
      <stop offset="100%" stop-color="${p.violet}" />
    </linearGradient>
  `;

  const body = `
    ${renderGlassPanelChrome(p, prefix, W, H, 16, bounds)}

    <!-- Top-Left Eyebrow + Inline Mode Pill (Zero Stranded Badge) -->
    <circle cx="32" cy="30.5" r="2.9" fill="${p.apricot}" />
    <text x="43" y="34" fill="${p.inkMuted}" font-size="10.2" font-weight="600" letter-spacing="0.16em">01 · PHILOSOPHY</text>
    <rect x="${pillX}" y="19.5" width="${pillW}" height="22" rx="11" fill="${p.pillBg}" stroke="${p.pillStroke}" stroke-width="1" />
    <text x="${pillX + pillW / 2}" y="33.8" text-anchor="middle" fill="${mode === "endgame" ? p.apricot : p.ink}" font-size="9" font-weight="600" letter-spacing="0.12em">${esc(modeLabel)}</text>

    <!-- Full-Width Editorial Serif Manifesto -->
    <text x="28" y="84" class="serif" fill="${p.ink}" font-size="25.5" font-weight="600" letter-spacing="0.01em">Engineering resilient web systems,</text>
    <text x="28" y="116" class="serif" fill="url(#${prefix}-accent)" font-size="26" font-style="italic" font-weight="600" letter-spacing="0.01em">applied AI pipelines, and software</text>
    <text x="28" y="147" class="sans" fill="${p.tone === "dark" ? "#DDD8EA" : "#3A3F4B"}" font-size="13" font-weight="400" letter-spacing="0.015em">crafted with physical weight, calm restraint, and zero noise.</text>

    <!-- Bottom Hairline and 4-Column Metric Strip -->
    <line x1="28" y1="168" x2="574" y2="168" stroke="${p.hairline}" stroke-width="1" />
    ${metricsMarkup}
  `;

  return wrapSvgV7(W, H, `Editorial Manifesto — ${p.tone}`, defs, body);
}

// ============================================================================
// ROW 2B — DYNAMIC ISLAND LIVE COMMIT & QUEST POD (372 x 248, width="36.8%")
// ============================================================================

function renderIslandPod(
  config: ProfileConfig,
  telemetry: TelemetrySnapshot,
  p: Palette,
): string {
  const W = 372;
  const H = 248;
  const bounds: GlassBounds = { x: 6, y: 4, w: 364, h: 240 };
  const prefix = `is-${p.tone}`;

  const commitLines = wrapLines(telemetry.latestCommit.message, 40, 2);
  const questLines = wrapLines(config.identity.currentQuest, 47, 2);
  const isSingleQuestLine = questLines.length === 1;

  // Flush-right grouped [LVL XX] pill + ~8px gap + XX% XP
  const xpLabel = `${telemetry.xpPercent}% XP`;
  const xpEstW = Math.round(xpLabel.length * 6.8 + 8);
  const lvlW = 58;
  const lvlX = 348 - xpEstW - lvlW;

  // 12-segment XP bar flush across x=24..348 (324px)
  const segCount = 12;
  const segW = 23;
  const segGap = 4.36;
  const filledSegs = Math.max(1, Math.round((telemetry.xpPercent / 100) * segCount));
  const xpSegs = Array.from({ length: segCount }, (_, i) => {
    const sx = 24 + i * (segW + segGap);
    const active = i < filledSegs;
    return `<rect x="${sx.toFixed(1)}" y="221" width="${segW}" height="5.5" rx="2.75" fill="${active ? `url(#${prefix}-xp)` : p.trackStroke}" />`;
  }).join("");

  const defs = `
    ${glassPanelDefs(p, prefix, W, H, bounds)}
    <linearGradient id="${prefix}-xp" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.apricot}" />
      <stop offset="55%" stop-color="${p.coral}" />
      <stop offset="100%" stop-color="${p.violet}" />
    </linearGradient>
    <radialGradient id="${prefix}-pod-glow" cx="18%" cy="16%" r="65%">
      <stop offset="0%" stop-color="${p.emerald}" stop-opacity="${p.tone === "dark" ? 0.16 : 0.1}" />
      <stop offset="100%" stop-color="${p.glassTop}" stop-opacity="0" />
    </radialGradient>
  `;

  const body = `
    ${renderGlassPanelChrome(p, prefix, W, H, 16, bounds)}
    <g clip-path="url(#${prefix}-clip)">
      <rect x="${bounds.x}" y="${bounds.y}" width="${bounds.w}" height="${bounds.h}" fill="url(#${prefix}-pod-glow)" />
    </g>

    <!-- Top Status Row (Cleanly Left-Aligned) -->
    <rect x="24" y="19" width="184" height="24" rx="12" fill="${p.pillBg}" stroke="${p.pillStroke}" stroke-width="1" />
    <circle cx="38" cy="31" r="3.4" fill="${p.emerald}">
      <animate attributeName="opacity" values="1;0.38;1" dur="2.4s" repeatCount="indefinite" />
    </circle>
    <text x="49" y="34.5" fill="${p.ink}" font-size="9.6" font-weight="600" letter-spacing="0.12em">SIGNAL ONLINE · IST</text>

    <!-- Latest Commit Section: Inline Timestamp -->
    <text x="24" y="70" fill="${p.inkSubtle}" font-size="9.6" font-weight="600" letter-spacing="0.14em">LATEST COMMIT<tspan fill="${p.inkMuted}"> · </tspan><tspan fill="${p.emerald}" font-weight="700">${esc(telemetry.latestCommit.when.toUpperCase())}</tspan></text>
    <text x="24" y="92" fill="${p.apricot}" font-size="11.8" font-weight="600">${esc(telemetry.latestCommit.repo)}</text>
    ${commitLines
      .map(
        (ln, i) =>
          `<text x="24" y="${113 + i * 17}" class="sans" fill="${p.ink}" font-size="12.2" font-weight="400">${esc(ln)}</text>`,
      )
      .join("")}

    <!-- Subtle Hairline Divider -->
    <line x1="24" y1="152" x2="348" y2="152" stroke="${p.hairline}" stroke-width="1" />

    <!-- Active Quest Section: LVL Pill Flush Right Next to % XP -->
    <polygon points="30,164 32,168.8 36.8,170.8 32,172.8 30,177.6 28,172.8 23.2,170.8 28,168.8" fill="${p.apricot}" />
    <text x="42" y="174.5" fill="${p.inkSubtle}" font-size="9.6" font-weight="600" letter-spacing="0.14em">ACTIVE QUEST</text>

    <rect x="${lvlX}" y="160.5" width="${lvlW}" height="20" rx="10" fill="${p.pillBg}" stroke="${p.pillStroke}" stroke-width="1" />
    <text x="${lvlX + lvlW / 2}" y="174" text-anchor="middle" fill="${p.apricot}" font-size="9.4" font-weight="700" letter-spacing="0.09em">LVL ${telemetry.level}</text>
    <text x="348" y="174.5" text-anchor="end" fill="${p.inkMuted}" font-size="9.8" font-weight="600">${esc(xpLabel)}</text>

    ${questLines
      .map(
        (ln, i) =>
          `<text x="24" y="${(isSingleQuestLine ? 202 : 195) + i * 15.5}" class="sans" fill="${p.ink}" font-size="${isSingleQuestLine ? "12" : "11.6"}" font-weight="500">${esc(ln)}</text>`,
      )
      .join("")}
    ${xpSegs}
  `;

  return wrapSvgV7(W, H, `Live Commit & Quest Pod — ${p.tone}`, defs, body);
}

// ============================================================================
// ROW 3 — NEURAL GALAXY STACK MAP (1000 x 394, transparent outer blend)
// ============================================================================

interface NodeCoord {
  x: number;
  y: number;
  w: number;
  groupIdx: number;
}

function renderStackGalaxy(config: ProfileConfig, p: Palette): string {
  const W = 1000;
  const H = 394;
  const cx = 500;
  const cy = 218;
  const prefix = `sg-${p.tone}`;

  // Staggered orbital quadrant placements (+14px vertical offset for eyebrow air gap)
  const slots: Record<string, NodeCoord[]> = {
    FRONTEND: [
      { x: 24, y: 102, w: 158, groupIdx: 0 },
      { x: 194, y: 116, w: 150, groupIdx: 0 },
      { x: 46, y: 150, w: 152, groupIdx: 0 },
      { x: 210, y: 164, w: 164, groupIdx: 0 },
    ],
    "BACKEND & DATA": [
      { x: 656, y: 116, w: 154, groupIdx: 1 },
      { x: 820, y: 102, w: 156, groupIdx: 1 },
      { x: 628, y: 164, w: 150, groupIdx: 1 },
      { x: 790, y: 150, w: 158, groupIdx: 1 },
    ],
    "AI & SYSTEMS": [
      { x: 46, y: 246, w: 146, groupIdx: 2 },
      { x: 204, y: 232, w: 164, groupIdx: 2 },
      { x: 24, y: 296, w: 152, groupIdx: 2 },
      { x: 188, y: 282, w: 174, groupIdx: 2 },
    ],
    "INFRA & WORKFLOW": [
      { x: 626, y: 232, w: 154, groupIdx: 3 },
      { x: 790, y: 246, w: 170, groupIdx: 3 },
      { x: 640, y: 282, w: 166, groupIdx: 3 },
      { x: 816, y: 296, w: 160, groupIdx: 3 },
    ],
  };

  const clusterColors = [p.apricot, p.emerald, p.violet, p.coral];
  const nodeMarkup: string[] = [];
  const filamentMarkup: string[] = [];
  const motionPaths: string[] = [];

  config.stack.forEach((group, gIdx) => {
    const coords = slots[group.group] ?? [];
    const accent = clusterColors[gIdx % clusterColors.length] ?? p.apricot;

    group.items.forEach((item, i) => {
      const c = coords[i];
      if (!c) return;
      const nh = 34;
      const ncx = c.x + c.w / 2;
      const ncy = c.y + nh / 2;

      // Connect inner edge of node to core via delicate curved synaptic filament
      const attachX = ncx < cx ? c.x + c.w : c.x;
      const qx = (attachX + cx) / 2 + (gIdx % 2 === 0 ? 18 : -18);
      const qy = (ncy + cy) / 2 + (gIdx < 2 ? -22 : 22);
      const pathId = `${prefix}-syn-${gIdx}-${i}`;
      const d = `M ${cx} ${cy} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${attachX} ${ncy}`;

      filamentMarkup.push(
        `<path id="${pathId}" d="${d}" fill="none" stroke="${accent}" stroke-opacity="${p.tone === "dark" ? 0.28 : 0.26}" stroke-width="${i % 2 === 0 ? 1.1 : 0.85}" />`,
      );

      // Animate impulses on half the filaments so motion feels organic & calm
      if (i % 2 === 0) {
        const dur = (3.4 + gIdx * 0.6 + i * 0.4).toFixed(1);
        const begin = `${(gIdx * 0.55 + i * 0.3).toFixed(2)}s`;
        motionPaths.push(`
          <circle r="2.6" fill="${accent}" opacity="0">
            <animateMotion dur="${dur}s" begin="${begin}" repeatCount="indefinite" path="${d}" />
            <animate attributeName="opacity" values="0;0.95;0.95;0" keyTimes="0;0.15;0.82;1" dur="${dur}s" begin="${begin}" repeatCount="indefinite" />
          </circle>
        `);
      }

      const isCore = item.level === "core";
      const statusDot = isCore
        ? `<circle cx="${c.x + c.w - 13}" cy="${ncy}" r="2.8" fill="${p.tone === "dark" ? p.chromeB : p.ink}" />`
        : `<circle cx="${c.x + c.w - 13}" cy="${ncy}" r="2.8" fill="${p.apricot}"><animate attributeName="opacity" values="1;0.32;1" dur="2.6s" repeatCount="indefinite" /></circle>`;

      nodeMarkup.push(`
        <g filter="url(#${prefix}-node-sh)">
          <rect x="${c.x}" y="${c.y}" width="${c.w}" height="${nh}" rx="17" fill="${p.glassNodeFill}" stroke="${p.glassNodeStroke}" stroke-width="1" />
        </g>
        <line x1="${c.x + 17}" y1="${c.y + 0.75}" x2="${c.x + c.w - 17}" y2="${c.y + 0.75}" stroke="${p.topRimMid}" stroke-opacity="${p.tone === "dark" ? 0.5 : 0.9}" stroke-width="0.9" />
        <g transform="translate(${c.x + 10}, ${c.y + 7}) scale(0.83)">
          ${renderTechIconMarkup(item.name, p)}
        </g>
        <text x="${c.x + 35}" y="${ncy + 4}" class="sans" fill="${p.ink}" font-size="11.8" font-weight="500">${esc(item.name)}</text>
        ${statusDot}
      `);
    });
  });

  const defs = `
    <radialGradient id="${prefix}-core-aura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.apricot}" stop-opacity="${p.tone === "dark" ? 0.34 : 0.22}" />
      <stop offset="46%" stop-color="${p.violet}" stop-opacity="${p.tone === "dark" ? 0.20 : 0.12}" />
      <stop offset="100%" stop-color="${p.canvas}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="${prefix}-chrome-orb" cx="35%" cy="28%" r="72%">
      <stop offset="0%" stop-color="${p.tone === "dark" ? "#FFFFFF" : "#FFFFFF"}" />
      <stop offset="42%" stop-color="${p.tone === "dark" ? "#CBD5E1" : "#E8E3DC"}" />
      <stop offset="78%" stop-color="${p.tone === "dark" ? "#3B335C" : "#C8C1D6"}" />
      <stop offset="100%" stop-color="${p.tone === "dark" ? "#161B2E" : "#9E96B0"}" />
    </radialGradient>
    <linearGradient id="${prefix}-ring-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.apricot}" stop-opacity="0.58" />
      <stop offset="50%" stop-color="${p.chromeA}" stop-opacity="0.34" />
      <stop offset="100%" stop-color="${p.violet}" stop-opacity="0.58" />
    </linearGradient>
    <filter id="${prefix}-node-sh" x="-15%" y="-30%" width="130%" height="180%">
      <feDropShadow dx="0" dy="${p.tone === "dark" ? 4 : 3}" stdDeviation="${p.tone === "dark" ? 6 : 4}" flood-color="${p.shadowColor}" flood-opacity="${p.tone === "dark" ? 0.36 : 0.08}" />
    </filter>
  `;

  const body = `
    <!-- Section Title Row (frameless, generous +12px air gap above serif headline) -->
    <circle cx="28" cy="22.5" r="2.9" fill="${p.violet}" />
    <text x="39" y="26" fill="${p.inkMuted}" font-size="10.8" font-weight="600" letter-spacing="0.18em">02 · SYSTEM TOPOLOGY</text>
    <text x="24" y="64" class="serif" fill="${p.ink}" font-size="27" font-style="italic" font-weight="600">Neural Stack Orbit</text>

    <!-- Legend Top Right -->
    <circle cx="788" cy="24" r="3" fill="${p.tone === "dark" ? p.chromeB : p.ink}" />
    <text x="798" y="27.5" fill="${p.inkMuted}" font-size="10.5" font-weight="600" letter-spacing="0.13em">CORE</text>
    <circle cx="868" cy="24" r="3" fill="${p.apricot}" />
    <text x="878" y="27.5" fill="${p.inkMuted}" font-size="10.5" font-weight="600" letter-spacing="0.13em">BUILDING</text>

    <!-- Soft Atmospheric Core Halo -->
    <ellipse cx="${cx}" cy="${cy}" rx="280" ry="150" fill="url(#${prefix}-core-aura)" />

    <!-- 3 Nested Concentric Orbital Rings -->
    <g transform="rotate(-4 ${cx} ${cy})">
      <ellipse cx="${cx}" cy="${cy}" rx="126" ry="52" fill="none" stroke="url(#${prefix}-ring-grad)" stroke-width="1.2" />
      <ellipse cx="${cx}" cy="${cy}" rx="250" ry="102" fill="none" stroke="${p.border}" stroke-dasharray="4 6" stroke-width="1" />
      <ellipse cx="${cx}" cy="${cy}" rx="392" ry="146" fill="none" stroke="${p.hairline}" stroke-width="0.95" />
    </g>

    <!-- Synaptic Filaments + Travelling Light Impulses -->
    ${filamentMarkup.join("\n")}
    ${motionPaths.join("\n")}

    <!-- Liquid-Chrome Core -->
    <circle cx="${cx}" cy="${cy}" r="50" fill="url(#${prefix}-chrome-orb)" stroke="${p.topRimMid}" stroke-width="1.4" />
    <circle cx="${cx}" cy="${cy}" r="42" fill="${p.tone === "dark" ? "#101526" : "#FAF8F4"}" fill-opacity="${p.tone === "dark" ? 0.86 : 0.90}" stroke="${p.border}" stroke-width="0.85" />
    <text x="${cx}" y="${cy - 3}" text-anchor="middle" class="serif" fill="${p.ink}" font-size="18.5" font-weight="700" letter-spacing="0.12em">SARIT</text>
    <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="${p.apricot}" font-size="9.6" font-weight="600" letter-spacing="0.12em">· STACK</text>

    <!-- Quadrant Labels -->
    <text x="28" y="92" fill="${p.apricot}" font-size="10.4" font-weight="700" letter-spacing="0.16em">FRONTEND</text>
    <text x="972" y="92" text-anchor="end" fill="${p.emerald}" font-size="10.4" font-weight="700" letter-spacing="0.16em">BACKEND &amp; DATA</text>
    <text x="28" y="362" fill="${p.violet}" font-size="10.4" font-weight="700" letter-spacing="0.16em">AI &amp; SYSTEMS</text>
    <text x="972" y="362" text-anchor="end" fill="${p.coral}" font-size="10.4" font-weight="700" letter-spacing="0.16em">INFRA &amp; WORKFLOW</text>

    <!-- 16 Frosted-Glass Orbital Nodes -->
    ${nodeMarkup.join("\n")}
  `;

  return wrapSvgV7(W, H, `Neural Galaxy Stack Map — ${p.tone}`, defs, body);
}

// ============================================================================
// ROW 4 — PROJECTS HEADER (1000 x 84, transparent)
// ============================================================================

function renderProjectsHeader(
  unlockedCount: number,
  totalCount: number,
  p: Palette,
): string {
  const W = 1000;
  const H = 84;
  const prefix = `ph-${p.tone}`;
  const pct = Math.round((unlockedCount / Math.max(1, totalCount)) * 100);
  const barW = 86;
  const fillW = Math.round((pct / 100) * barW);

  const defs = `
    <linearGradient id="${prefix}-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.apricot}" />
      <stop offset="55%" stop-color="${p.coral}" />
      <stop offset="100%" stop-color="${p.violet}" />
    </linearGradient>
  `;

  const body = `
    <circle cx="14" cy="18.5" r="2.9" fill="${p.apricot}" />
    <text x="25" y="22" fill="${p.inkMuted}" font-size="10.8" font-weight="600" letter-spacing="0.18em">03 · SELECTED WORKS</text>
    <text x="10" y="66" class="serif" fill="${p.ink}" font-size="31" font-style="italic" font-weight="600">Built Beneath the Horizon</text>

    <!-- Minimal Frosted Progress Pill (Centered Vertically With Block) -->
    <rect x="${W - 238}" y="28" width="228" height="32" rx="16" fill="${p.glassNodeFill}" stroke="${p.border}" stroke-width="1" />
    <text x="${W - 222}" y="47.5" fill="${p.ink}" font-size="10.3" font-weight="600" letter-spacing="0.12em">${unlockedCount} / ${totalCount} UNLOCKED</text>
    <rect x="${W - 108}" y="41.5" width="${barW}" height="5" rx="2.5" fill="${p.trackStroke}" />
    <rect x="${W - 108}" y="41.5" width="${fillW}" height="5" rx="2.5" fill="url(#${prefix}-grad)" />
  `;

  return wrapSvgV7(W, H, `Selected Works Header — ${p.tone}`, defs, body);
}

// ============================================================================
// BESPOKE COVER SCHEMATICS & FROSTED PRIVACY SEAL (for Slots 02-06)
// ============================================================================

function renderUnlockedCoverArt(
  slotId: string,
  w: number,
  h: number,
  p: Palette,
): string {
  const cx = w / 2;
  const cy = h / 2;

  if (slotId === "craftsy") {
    // Bespoke animated freelance marketplace studio board
    const cardBg = p.tone === "dark" ? "rgba(255,255,255,0.05)" : "rgba(20,22,29,0.035)";
    const arcD = `M 54 78 Q ${cx} 26 ${w - 58} 60`;
    return `
      <rect x="14" y="12" width="${w - 28}" height="${h - 24}" rx="10" fill="${cardBg}" stroke="${p.hairline}" stroke-width="1" />
      <line x1="22" y1="29" x2="${w - 22}" y2="29" stroke="${p.hairline}" stroke-width="0.9" />
      <circle cx="28" cy="20.5" r="2.3" fill="${p.coral}" />
      <circle cx="37" cy="20.5" r="2.3" fill="${p.apricot}" />
      <circle cx="46" cy="20.5" r="2.3" fill="${p.violet}" />
      <text x="${w - 26}" y="23.5" text-anchor="end" fill="${p.inkSubtle}" font-size="7.8" font-weight="600" letter-spacing="0.1em">MARKET</text>

      <!-- Left brief listing tile -->
      <rect x="26" y="38" width="96" height="48" rx="7" fill="${p.pillBg}" stroke="${p.border}" stroke-width="0.85" />
      <rect x="35" y="47" width="44" height="5" rx="2.5" fill="${p.apricot}" fill-opacity="0.72" />
      <rect x="35" y="57" width="76" height="3.5" rx="1.75" fill="${p.inkMuted}" fill-opacity="0.38" />
      <rect x="35" y="64" width="60" height="3.5" rx="1.75" fill="${p.inkMuted}" fill-opacity="0.28" />
      <rect x="35" y="73" width="28" height="6" rx="3" fill="${p.violet}" fill-opacity="0.45" />

      <!-- Right creator profile tile -->
      <rect x="${w - 134}" y="38" width="108" height="48" rx="7" fill="${p.pillBg}" stroke="${p.border}" stroke-width="0.85" />
      <circle cx="${w - 116}" cy="53" r="8" fill="${p.coral}" fill-opacity="0.28" stroke="${p.coral}" stroke-width="1" />
      <circle cx="${w - 116}" cy="53" r="2.8" fill="${p.apricot}" />
      <rect x="${w - 102}" y="48" width="52" height="4.5" rx="2.25" fill="${p.ink}" fill-opacity="0.62" />
      <rect x="${w - 102}" y="56" width="36" height="3.5" rx="1.75" fill="${p.inkMuted}" fill-opacity="0.36" />
      <rect x="${w - 124}" y="70" width="88" height="9" rx="4.5" fill="${p.apricot}" fill-opacity="0.22" stroke="${p.apricot}" stroke-opacity="0.6" stroke-width="0.8">
        <animate attributeName="opacity" values="0.65;1;0.65" dur="3.0s" repeatCount="indefinite" />
      </rect>
      <circle cx="${w - 80}" cy="74.5" r="2" fill="${p.apricot}" />

      <!-- Animated matching arc linking client brief and creator -->
      <path d="${arcD}" fill="none" stroke="${p.violet}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3 4" />
      <circle r="3.4" fill="${p.apricot}">
        <animateMotion dur="2.8s" repeatCount="indefinite" path="${arcD}" />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.82;1" dur="2.8s" repeatCount="indefinite" />
      </circle>
      <circle cx="54" cy="78" r="2.8" fill="${p.violet}" />
      <circle cx="${w - 58}" cy="60" r="2.8" fill="${p.coral}" />
    `;
  }

  if (slotId === "uptimepulse") {
    // Bespoke animated heartbeat & latency telemetry monitor
    const cardBg = p.tone === "dark" ? "rgba(255,255,255,0.05)" : "rgba(20,22,29,0.035)";
    const pulsePath = `M 24 62 L 66 62 L 78 62 L 88 44 L 99 76 L 111 35 L 122 68 L 132 58 L 146 62 L 178 62 L 188 50 L 198 70 L 208 62 L ${w - 24} 62`;
    const areaPath = `${pulsePath} L ${w - 24} 82 L 24 82 Z`;
    const ticks = Array.from({ length: 18 }, (_, i) => {
      const tx = 26 + i * 12.6;
      const isSpike = i === 7 || i === 13;
      const col = isSpike ? p.apricot : p.emerald;
      const op = isSpike ? 0.92 : 0.42 + (i % 3) * 0.14;
      return `<rect x="${tx.toFixed(1)}" y="85" width="7.2" height="6" rx="1.6" fill="${col}" fill-opacity="${op.toFixed(2)}" />`;
    }).join("");
    return `
      <rect x="14" y="12" width="${w - 28}" height="${h - 24}" rx="10" fill="${cardBg}" stroke="${p.hairline}" stroke-width="1" />
      <line x1="24" y1="30" x2="${w - 24}" y2="30" stroke="${p.hairline}" stroke-width="0.9" />
      <circle cx="30" cy="21" r="3" fill="${p.emerald}">
        <animate attributeName="opacity" values="1;0.35;1" dur="1.9s" repeatCount="indefinite" />
      </circle>
      <text x="39" y="24.2" fill="${p.emerald}" font-size="8.2" font-weight="700" letter-spacing="0.12em">UP · 99.9%</text>
      <text x="${w - 26}" y="24.2" text-anchor="end" fill="${p.inkSubtle}" font-size="7.8" font-weight="600" letter-spacing="0.08em">42MS AVG</text>

      <!-- Subtle oscilloscope guide grid -->
      <line x1="24" y1="46" x2="${w - 24}" y2="46" stroke="${p.hairline}" stroke-dasharray="2 4" stroke-width="0.7" />
      <line x1="24" y1="62" x2="${w - 24}" y2="62" stroke="${p.hairline}" stroke-dasharray="2 4" stroke-width="0.7" />
      <line x1="24" y1="78" x2="${w - 24}" y2="78" stroke="${p.hairline}" stroke-width="0.7" />

      <!-- Heartbeat area wash + waveform -->
      <path d="${areaPath}" fill="${p.emerald}" fill-opacity="${p.tone === "dark" ? 0.14 : 0.12}" />
      <path d="${pulsePath}" fill="none" stroke="${p.emerald}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" />

      <!-- Animated telemetry beacon tracing ECG curve -->
      <circle r="5.5" fill="${p.emerald}" fill-opacity="0.28">
        <animateMotion dur="2.6s" repeatCount="indefinite" path="${pulsePath}" />
      </circle>
      <circle r="2.7" fill="${p.tone === "dark" ? "#ECFDF5" : p.emerald}">
        <animateMotion dur="2.6s" repeatCount="indefinite" path="${pulsePath}" />
      </circle>

      <!-- Uptime status strip -->
      ${ticks}
    `;
  }

  if (slotId === "slot-saas") {
    // Multi-tenant dashboard telemetry matrix
    const bars = [26, 44, 34, 58, 48, 66, 52];
    const bw = Math.min(18, (w - 84) / bars.length - 6);
    const startX = cx - ((bw + 6) * bars.length - 6) / 2;
    const barSvg = bars
      .map((val, i) => {
        const bh = Math.round((val / 70) * (h - 52));
        const x = startX + i * (bw + 6);
        const y = h - 22 - bh;
        const col = i === bars.length - 1 ? p.apricot : i % 2 === 0 ? p.violet : p.coral;
        return `<rect x="${x.toFixed(1)}" y="${y}" width="${bw.toFixed(1)}" height="${bh}" rx="3" fill="${col}" fill-opacity="${i === bars.length - 1 ? 0.9 : 0.42}">
          <animate attributeName="opacity" values="0.5;0.95;0.5" dur="${(2.6 + i * 0.25).toFixed(2)}s" repeatCount="indefinite" />
        </rect>`;
      })
      .join("");
    return `
      <rect x="18" y="16" width="${w - 36}" height="${h - 32}" rx="10" fill="${p.pillBg}" stroke="${p.hairline}" stroke-width="1" />
      <line x1="30" y1="34" x2="${w - 30}" y2="34" stroke="${p.hairline}" stroke-width="1" />
      <circle cx="34" cy="25" r="2.4" fill="${p.coral}" />
      <circle cx="44" cy="25" r="2.4" fill="${p.apricot}" />
      <circle cx="54" cy="25" r="2.4" fill="${p.emerald}" />
      ${barSvg}
    `;
  }

  if (slotId === "slot-ai") {
    // Vector embedding constellation + retrieval beams
    const pts = [
      [cx - 64, cy - 22],
      [cx - 28, cy + 28],
      [cx, cy - 4],
      [cx + 36, cy - 28],
      [cx + 68, cy + 16],
      [cx + 12, cy + 32],
    ];
    const edges = [
      [0, 2],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 4],
      [1, 5],
      [5, 4],
    ];
    const lines = edges
      .map(([a, b]) => {
        const pa = pts[a!]!;
        const pb = pts[b!]!;
        return `<line x1="${pa[0]}" y1="${pa[1]}" x2="${pb[0]}" y2="${pb[1]}" stroke="${p.violet}" stroke-opacity="0.48" stroke-width="1.2" />`;
      })
      .join("");
    const nodes = pts
      .map(
        (pt, i) =>
          `<circle cx="${pt[0]}" cy="${pt[1]}" r="${i === 2 ? 7 : 4.2}" fill="${i === 2 ? p.apricot : i % 2 === 0 ? p.violet : p.coral}">
            ${i === 2 ? `<animate attributeName="r" values="6.4;8.2;6.4" dur="2.8s" repeatCount="indefinite" />` : ""}
          </circle>`,
      )
      .join("");
    return `
      <ellipse cx="${cx}" cy="${cy}" rx="${w * 0.34}" ry="${h * 0.36}" fill="none" stroke="${p.hairline}" stroke-dasharray="3 5" />
      ${lines}
      ${nodes}
    `;
  }

  if (slotId === "slot-systems") {
    // Distributed event queue lanes & moving packets
    const ys = [cy - 28, cy, cy + 28];
    const lanes = ys
      .map(
        (y, i) => `
          <line x1="28" y1="${y}" x2="${w - 28}" y2="${y}" stroke="${p.hairline}" stroke-width="1.4" />
          <rect x="28" y="${y - 5}" width="10" height="10" rx="2.5" fill="${p.pillBg}" stroke="${p.border}" />
          <rect x="${w - 38}" y="${y - 5}" width="10" height="10" rx="2.5" fill="${p.pillBg}" stroke="${p.border}" />
          <circle cx="40" cy="${y}" r="3.4" fill="${i === 0 ? p.apricot : i === 1 ? p.emerald : p.violet}">
            <animate attributeName="cx" values="42;${w - 42}" dur="${(2.3 + i * 0.65).toFixed(2)}s" repeatCount="indefinite" />
          </circle>
        `,
      )
      .join("");
    return lanes;
  }

  if (slotId === "slot-oss") {
    // Merged PR git branch graph
    return `
      <line x1="34" y1="${cy}" x2="${w - 34}" y2="${cy}" stroke="${p.emerald}" stroke-opacity="0.72" stroke-width="2" />
      <path d="M 56 ${cy} C 78 ${cy}, 74 ${cy - 34}, 102 ${cy - 34} L ${w - 86} ${cy - 34} C ${w - 60} ${cy - 34}, ${w - 64} ${cy}, ${w - 40} ${cy}" fill="none" stroke="${p.violet}" stroke-opacity="0.82" stroke-width="1.7" />
      <path d="M 70 ${cy} C 92 ${cy}, 88 ${cy + 32}, 116 ${cy + 32} L ${w - 98} ${cy + 32} C ${w - 72} ${cy + 32}, ${w - 78} ${cy}, ${w - 54} ${cy}" fill="none" stroke="${p.apricot}" stroke-opacity="0.8" stroke-width="1.7" />
      <circle cx="56" cy="${cy}" r="5" fill="${p.emerald}" />
      <circle cx="110" cy="${cy - 34}" r="4.5" fill="${p.violet}" />
      <circle cx="122" cy="${cy + 32}" r="4.5" fill="${p.apricot}" />
      <circle cx="${w - 40}" cy="${cy}" r="6" fill="${p.emerald}">
        <animate attributeName="opacity" values="1;0.45;1" dur="2.5s" repeatCount="indefinite" />
      </circle>
    `;
  }

  // profile-forge default: Dual-reality orbital SVG compiler emblem
  return `
    <circle cx="${cx}" cy="${cy}" r="${Math.min(w, h) * 0.34}" fill="none" stroke="${p.hairline}" stroke-dasharray="4 5" />
    <ellipse cx="${cx}" cy="${cy}" rx="${Math.min(w, h) * 0.4}" ry="${Math.min(w, h) * 0.16}" transform="rotate(-18 ${cx} ${cy})" fill="none" stroke="${p.apricot}" stroke-opacity="0.72" stroke-width="1.35" />
    <ellipse cx="${cx}" cy="${cy}" rx="${Math.min(w, h) * 0.4}" ry="${Math.min(w, h) * 0.16}" transform="rotate(24 ${cx} ${cy})" fill="none" stroke="${p.violet}" stroke-opacity="0.72" stroke-width="1.35" />
    <polygon points="${cx},${cy - 22} ${cx + 22},${cy} ${cx},${cy + 22} ${cx - 22},${cy}" fill="${p.pillBg}" stroke="${p.apricot}" stroke-width="1.5" />
    <circle cx="${cx}" cy="${cy}" r="5" fill="${p.coral}" />
  `;
}

/** V3 Diffused Frosted Privacy Glass cover for LOCKED slots — luminous aurora behind crystal lock. */
function renderLockedFrostedCover(
  prefix: string,
  x: number,
  y: number,
  w: number,
  h: number,
  p: Palette,
): string {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return `
    <g clip-path="url(#${prefix}-cov-clip)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.tone === "dark" ? "#15192B" : "#F3F0EA"}" />
      <!-- Soft golden-violet aurora bleeding behind frosted glass -->
      <ellipse cx="${x + w * 0.32}" cy="${y + h * 0.36}" rx="${w * 0.48}" ry="${h * 0.56}" fill="${p.apricot}" fill-opacity="${p.tone === "dark" ? 0.24 : 0.22}" />
      <ellipse cx="${x + w * 0.72}" cy="${y + h * 0.68}" rx="${w * 0.52}" ry="${h * 0.58}" fill="${p.violet}" fill-opacity="${p.tone === "dark" ? 0.26 : 0.20}" />
      <ellipse cx="${x + w * 0.55}" cy="${y + h * 0.22}" rx="${w * 0.34}" ry="${h * 0.4}" fill="${p.coral}" fill-opacity="${p.tone === "dark" ? 0.16 : 0.14}" />
      <!-- Frosted privacy veil -->
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.tone === "dark" ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.48)"}" />
      <!-- Whisper-thin animated liquid-silver scan glint -->
      <rect x="${x - 60}" y="${y}" width="54" height="${h}" fill="${p.tone === "dark" ? "#FFFFFF" : "#FFFFFF"}" fill-opacity="${p.tone === "dark" ? 0.10 : 0.42}" transform="skewX(-18)">
        <animate attributeName="x" values="${x - 90};${x + w + 90}" dur="4.8s" repeatCount="indefinite" />
      </rect>
      <!-- Sculpted crystal-chrome lock seal -->
      <circle cx="${cx}" cy="${cy}" r="24" fill="${p.tone === "dark" ? "rgba(18,22,40,0.68)" : "rgba(255,255,255,0.82)"}" stroke="${p.topRimMid}" stroke-width="1.2" />
      <path d="M ${cx - 6.5} ${cy - 2} V ${cy - 7} A 6.5 6.5 0 0 1 ${cx + 6.5} ${cy - 7} V ${cy - 2}" fill="none" stroke="${p.tone === "dark" ? p.chromeA : p.ink}" stroke-width="1.8" stroke-linecap="round" />
      <rect x="${cx - 9}" y="${cy - 2}" width="18" height="13" rx="3" fill="${p.apricot}" fill-opacity="${p.tone === "dark" ? 0.25 : 0.18}" stroke="${p.tone === "dark" ? p.apricot : p.ink}" stroke-width="1.4" />
      <circle cx="${cx}" cy="${cy + 4.5}" r="1.8" fill="${p.tone === "dark" ? p.ink : p.apricot}" />
    </g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="${p.border}" stroke-width="1" />
  `;
}

function inlineStarIcon(x: number, y: number, color: string): string {
  return `<polygon points="${x},${y - 5.2} ${x + 1.55},${y - 1.6} ${x + 5.4},${y - 1.3} ${x + 2.45},${y + 1.2} ${x + 3.4},${y + 5} ${x},${y + 2.95} ${x - 3.4},${y + 5} ${x - 2.45},${y + 1.2} ${x - 5.4},${y - 1.3} ${x - 1.55},${y - 1.6}" fill="${color}" />`;
}

// ============================================================================
// ROW 4B — VERTICAL FROSTED GLASS PROJECT CARD (320 x 336, Slots 02-04)
// ============================================================================

function renderVerticalProjectCard(
  slot: ProjectSlot,
  p: Palette,
): string {
  const W = 320;
  const H = 336;
  const prefix = `vc-${slot.slot}-${p.tone}`;
  const isLocked = slot.status === "LOCKED";
  const descLines = wrapLines(slot.description, 46, 2);

  const stackPills: string[] = [];
  let px = 22;
  for (const tag of slot.stack.slice(0, 3)) {
    const pw = Math.round(tag.length * 6.8 + 18);
    if (px + pw > W - 22) break;
    stackPills.push(`
      <rect x="${px}" y="253" width="${pw}" height="22" rx="6" fill="${p.pillBg}" stroke="${p.pillStroke}" stroke-width="0.9" />
      <text x="${px + pw / 2}" y="267.5" text-anchor="middle" fill="${p.pillText}" font-size="9.4" font-weight="500">${esc(tag)}</text>
    `);
    px += pw + 6;
  }

  const covX = 22;
  const covY = 48;
  const covW = W - 44;
  const covH = 110;

  const defs = `
    ${glassPanelDefs(p, prefix, W, H)}
    <clipPath id="${prefix}-cov-clip">
      <rect x="${covX}" y="${covY}" width="${covW}" height="${covH}" rx="12" />
    </clipPath>
  `;

  const cover = isLocked
    ? renderLockedFrostedCover(prefix, covX, covY, covW, covH, p)
    : `
      <rect x="${covX}" y="${covY}" width="${covW}" height="${covH}" rx="12" fill="${p.tone === "dark" ? "rgba(11, 14, 26, 0.56)" : "rgba(255, 255, 255, 0.72)"}" stroke="${p.hairline}" stroke-width="1" />
      <g transform="translate(${covX}, ${covY})">
        ${renderUnlockedCoverArt(slot.id, covW, covH, p)}
      </g>
    `;

  const starStr = String(slot.stars ?? 0);
  const langX = Math.round(41 + starStr.length * 7.2 + 8);
  const footer = isLocked
    ? `<text x="22" y="310" fill="${p.apricot}" font-size="9.6" font-weight="600" letter-spacing="0.06em">SEALED · ${esc(slot.unlockCondition ?? "IN PROGRESS")}</text>`
    : `
      ${inlineStarIcon(28, 305.5, p.apricot)}
      <text x="41" y="310" fill="${p.ink}" font-size="10.5" font-weight="600">${esc(starStr)}</text>
      <text x="${langX}" y="310" fill="${p.inkMuted}" font-size="10.5">· ${esc(slot.language ?? "TypeScript")}</text>
      <text x="${W - 22}" y="310" text-anchor="end" fill="${p.apricot}" font-size="10" font-weight="600" letter-spacing="0.1em">INSPECT ↗</text>
    `;

  const body = `
    ${renderGlassPanelChrome(p, prefix, W, H)}

    <!-- Top Meta Row -->
    <text x="22" y="33.5" fill="${p.inkSubtle}" font-size="10.2" font-weight="600" letter-spacing="0.16em">SLOT ${esc(slot.slot)}</text>
    <circle cx="${W - 76}" cy="30" r="2.9" fill="${isLocked ? p.violet : p.emerald}" />
    <text x="${W - 22}" y="33.5" text-anchor="end" fill="${isLocked ? p.inkMuted : p.emerald}" font-size="10" font-weight="600" letter-spacing="0.12em">${isLocked ? "SEALED" : "LIVE"}</text>

    ${cover}

    <!-- Title and Copy -->
    <text x="22" y="186" class="serif" fill="${p.ink}" font-size="24.5" font-weight="700" letter-spacing="0.025em">${esc(slot.title)}</text>
    <text x="22" y="206" class="sans" fill="${isLocked ? p.inkMuted : p.apricot}" font-size="12.2" font-weight="500">${esc(slot.subtitle)}</text>
    ${descLines
      .map(
        (ln, i) =>
          `<text x="22" y="${225 + i * 16}" class="sans" fill="${p.inkMuted}" font-size="11.8" font-weight="400">${esc(ln)}</text>`,
      )
      .join("")}

    ${stackPills.join("")}

    <line x1="22" y1="288" x2="${W - 22}" y2="288" stroke="${p.hairline}" stroke-width="1" />
    ${footer}
  `;

  return wrapSvgV7(W, H, `${slot.title} — ${p.tone}`, defs, body);
}

// ============================================================================
// ROW 4C — WIDE LANDSCAPE FROSTED GLASS CARD (486 x 236, Slots 05-06)
// ============================================================================

function renderLandscapeProjectCard(
  slot: ProjectSlot,
  p: Palette,
): string {
  const W = 486;
  const H = 236;
  const prefix = `lc-${slot.slot}-${p.tone}`;
  const isLocked = slot.status === "LOCKED";
  const descLines = wrapLines(slot.description, 46, 2);

  const covX = 20;
  const covY = 20;
  const covW = 166;
  const covH = H - 40;

  const rx = 206;
  const stackPills: string[] = [];
  let px = rx;
  for (const tag of slot.stack.slice(0, 3)) {
    const pw = Math.round(tag.length * 6.8 + 18);
    if (px + pw > W - 20) break;
    stackPills.push(`
      <rect x="${px}" y="156" width="${pw}" height="22" rx="6" fill="${p.pillBg}" stroke="${p.pillStroke}" stroke-width="0.9" />
      <text x="${px + pw / 2}" y="170.5" text-anchor="middle" fill="${p.pillText}" font-size="9.4" font-weight="500">${esc(tag)}</text>
    `);
    px += pw + 6;
  }

  const defs = `
    ${glassPanelDefs(p, prefix, W, H)}
    <clipPath id="${prefix}-cov-clip">
      <rect x="${covX}" y="${covY}" width="${covW}" height="${covH}" rx="12" />
    </clipPath>
  `;

  const cover = isLocked
    ? renderLockedFrostedCover(prefix, covX, covY, covW, covH, p)
    : `
      <rect x="${covX}" y="${covY}" width="${covW}" height="${covH}" rx="12" fill="${p.tone === "dark" ? "rgba(11, 14, 26, 0.56)" : "rgba(255, 255, 255, 0.72)"}" stroke="${p.hairline}" stroke-width="1" />
      <g transform="translate(${covX}, ${covY})">
        ${renderUnlockedCoverArt(slot.id, covW, covH, p)}
      </g>
    `;

  const starStr = String(slot.stars ?? 0);
  const langX = Math.round(rx + 19 + starStr.length * 7.2 + 8);
  const footer = isLocked
    ? `<text x="${rx}" y="210" fill="${p.apricot}" font-size="9.6" font-weight="600" letter-spacing="0.06em">SEALED · ${esc(slot.unlockCondition ?? "IN PROGRESS")}</text>`
    : `
      ${inlineStarIcon(rx + 6, 205.5, p.apricot)}
      <text x="${rx + 19}" y="210" fill="${p.ink}" font-size="10.5" font-weight="600">${esc(starStr)}</text>
      <text x="${langX}" y="210" fill="${p.inkMuted}" font-size="10.5">· ${esc(slot.language ?? "TypeScript")}</text>
      <text x="${W - 22}" y="210" text-anchor="end" fill="${p.apricot}" font-size="10" font-weight="600" letter-spacing="0.1em">INSPECT ↗</text>
    `;

  const body = `
    ${renderGlassPanelChrome(p, prefix, W, H)}
    ${cover}

    <text x="${rx}" y="42.5" fill="${p.inkSubtle}" font-size="10.2" font-weight="600" letter-spacing="0.16em">SLOT ${esc(slot.slot)}</text>
    <circle cx="${W - 76}" cy="39" r="2.9" fill="${isLocked ? p.violet : p.emerald}" />
    <text x="${W - 22}" y="42.5" text-anchor="end" fill="${isLocked ? p.inkMuted : p.emerald}" font-size="10" font-weight="600" letter-spacing="0.12em">${isLocked ? "SEALED" : "LIVE"}</text>

    <text x="${rx}" y="76" class="serif" fill="${p.ink}" font-size="26.5" font-weight="700" letter-spacing="0.02em">${esc(slot.title)}</text>
    <text x="${rx}" y="98" class="sans" fill="${isLocked ? p.inkMuted : p.apricot}" font-size="12.5" font-weight="500">${esc(slot.subtitle)}</text>
    ${descLines
      .map(
        (ln, i) =>
          `<text x="${rx}" y="${120 + i * 16.5}" class="sans" fill="${p.inkMuted}" font-size="12" font-weight="400">${esc(ln)}</text>`,
      )
      .join("")}

    ${stackPills.join("")}
    <line x1="${rx}" y1="190" x2="${W - 22}" y2="190" stroke="${p.hairline}" stroke-width="1" />
    ${footer}
  `;

  return wrapSvgV7(W, H, `${slot.title} — ${p.tone}`, defs, body);
}

// ============================================================================
// ROW 5 — 360° CELESTIAL PULSAR DIAL (1000 x 390, transparent outer blend)
// ============================================================================

function renderPulsarDial(
  telemetry: TelemetrySnapshot,
  p: Palette,
): string {
  const W = 1000;
  const H = 390;
  const cx = 500;
  const cy = 198;
  const prefix = `pd-${p.tone}`;

  const days = telemetry.dailyContributions;
  const maxCount = Math.max(1, ...days);
  const activeDays = days.filter((n) => n > 0).length;

  // Concentric orbital rings for 7 days of the week
  const innerR = 78;
  const ringStep = 11.5;
  const tracks = Array.from({ length: 7 }, (_, d) => {
    const r = innerR + d * ringStep;
    return `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${p.trackStroke}" stroke-width="0.75" />`;
  }).join("");

  // Outer astronomical degree ticks (52 weeks)
  const ticks = Array.from({ length: 52 }, (_, w) => {
    const a = -Math.PI / 2 + (w / 52) * Math.PI * 2;
    const isCardinal = w % 13 === 0;
    const r1 = 158;
    const r2 = isCardinal ? 168 : 163;
    const x1 = cx + Math.cos(a) * r1;
    const y1 = cy + Math.sin(a) * r1;
    const x2 = cx + Math.cos(a) * r2;
    const y2 = cy + Math.sin(a) * r2;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${isCardinal ? p.apricot : p.inkSubtle}" stroke-opacity="${isCardinal ? 0.85 : 0.4}" stroke-width="${isCardinal ? 1.4 : 0.8}" />`;
  }).join("");

  // Collect dot nodes and peak days for synaptic arcs
  const dots: string[] = [];
  const peaks: Array<{ x: number; y: number; count: number }> = [];

  for (let w = 0; w < 52; w++) {
    const a = -Math.PI / 2 + (w / 52) * Math.PI * 2;
    for (let d = 0; d < 7; d++) {
      const count = days[w * 7 + d] ?? 0;
      const r = innerR + d * ringStep;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      const ratio = count / maxCount;

      if (count === 0) {
        dots.push(
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.25" fill="${p.ringIdle}" />`,
        );
      } else if (ratio < 0.28) {
        dots.push(
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="${p.ringLow}" fill-opacity="0.82" />`,
        );
      } else if (ratio < 0.54) {
        dots.push(
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.9" fill="${p.ringMid}" fill-opacity="0.90" />`,
        );
      } else if (ratio < 0.78) {
        dots.push(
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${p.ringHigh}" fill-opacity="0.95" />`,
        );
      } else {
        peaks.push({ x, y, count });
        dots.push(
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.4" fill="${p.ringPeak}" fill-opacity="${p.tone === "dark" ? 0.28 : 0.20}" />` +
            `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.9" fill="${p.ringPeak}" />`,
        );
      }
    }
  }

  // Delicate synaptic arcs linking top peak commit days across the ring
  peaks.sort((a, b) => b.count - a.count);
  const topPeaks = peaks.slice(0, 7);
  const synapticArcs: string[] = [];
  for (let i = 0; i < topPeaks.length - 1; i++) {
    const a = topPeaks[i]!;
    const b = topPeaks[i + 1]!;
    const qx = (a.x + b.x) * 0.5 * 0.65 + cx * 0.35;
    const qy = (a.y + b.y) * 0.5 * 0.65 + cy * 0.35;
    synapticArcs.push(
      `<path d="M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}" fill="none" stroke="${p.apricot}" stroke-opacity="${p.tone === "dark" ? 0.34 : 0.28}" stroke-width="0.9" />`,
    );
  }

  // Language shares (right frameless panel)
  const langColors = [p.apricot, p.violet, p.coral, p.emerald];
  const langBars = telemetry.languages
    .slice(0, 4)
    .map((lang, i) => {
      const ly = 112 + i * 44;
      const bw = 228;
      const fw = Math.max(8, Math.round((lang.percent / 100) * bw));
      const col = langColors[i % langColors.length] ?? p.apricot;
      return `
        <text x="720" y="${ly}" class="sans" fill="${p.ink}" font-size="12.5" font-weight="500">${esc(lang.name)}</text>
        <text x="948" y="${ly}" text-anchor="end" fill="${p.inkMuted}" font-size="11.2" font-weight="600">${lang.percent}%</text>
        <rect x="720" y="${ly + 8}" width="${bw}" height="4.5" rx="2.25" fill="${p.trackStroke}" />
        <rect x="720" y="${ly + 8}" width="${fw}" height="4.5" rx="2.25" fill="${col}" />
      `;
    })
    .join("");

  // 5-tier intensity legend (left panel)
  const legendColors = [p.ringIdle, p.ringLow, p.ringMid, p.ringHigh, p.ringPeak];
  const legendDots = legendColors
    .map(
      (c, i) => `<circle cx="${104 + i * 16}" cy="291" r="${i === 4 ? 4.4 : 3.5}" fill="${c}" />`,
    )
    .join("");

  const lastCommitLines = wrapLines(telemetry.latestCommit.repo, 26, 1);

  const defs = `
    <radialGradient id="${prefix}-aura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.apricot}" stop-opacity="${p.tone === "dark" ? 0.22 : 0.14}" />
      <stop offset="52%" stop-color="${p.violet}" stop-opacity="${p.tone === "dark" ? 0.12 : 0.08}" />
      <stop offset="100%" stop-color="${p.canvas}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="${prefix}-sweep" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${p.apricot}" stop-opacity="0.92" />
      <stop offset="55%" stop-color="${p.topRimMid}" stop-opacity="0.45" />
      <stop offset="100%" stop-color="${p.topRimMid}" stop-opacity="0" />
    </linearGradient>
  `;

  const body = `
    <!-- Centerpiece Soft Aura -->
    <circle cx="${cx}" cy="${cy}" r="184" fill="url(#${prefix}-aura)" />

    <!-- Outer Compass Ring and Ticks -->
    <circle cx="${cx}" cy="${cy}" r="158" fill="none" stroke="${p.border}" stroke-width="0.9" />
    ${ticks}
    <text x="${cx}" y="23" text-anchor="middle" fill="${p.inkSubtle}" font-size="10" font-weight="600" letter-spacing="0.14em">W01</text>
    <text x="678" y="${cy + 3.5}" fill="${p.inkSubtle}" font-size="10" font-weight="600" letter-spacing="0.12em">W13</text>
    <text x="${cx}" y="383" text-anchor="middle" fill="${p.inkSubtle}" font-size="10" font-weight="600" letter-spacing="0.14em">W26</text>
    <text x="322" y="${cy + 3.5}" text-anchor="end" fill="${p.inkSubtle}" font-size="10" font-weight="600" letter-spacing="0.12em">W39</text>

    <!-- 7 Orbital Tracks + Synaptic Arcs + 364 Daily Star Nodes -->
    ${tracks}
    ${synapticArcs.join("\n")}
    ${dots.join("\n")}

    <!-- SMIL-Rotating Astronomical Sweep Arm (360deg / 24s) -->
    <g>
      <line x1="${cx}" y1="${cy - 68}" x2="${cx}" y2="${cy - 157}" stroke="url(#${prefix}-sweep)" stroke-width="1.35" stroke-linecap="round" />
      <circle cx="${cx}" cy="${cy - 157}" r="2.8" fill="${p.apricot}" />
      <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="24s" repeatCount="indefinite" />
    </g>

    <!-- Inner Luminous Core Readout -->
    <circle cx="${cx}" cy="${cy}" r="66" fill="${p.tone === "dark" ? "#11162B" : "#FAF8F4"}" fill-opacity="0.90" stroke="${p.border}" stroke-width="1.1" />
    <circle cx="${cx}" cy="${cy}" r="58" fill="none" stroke="${p.hairline}" stroke-width="0.75" />
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="serif" fill="${p.ink}" font-size="34" font-weight="700">${esc(telemetry.commitsYear.toLocaleString("en-US"))}</text>
    <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="${p.inkMuted}" font-size="9.5" font-weight="600" letter-spacing="0.12em">COMMITS · 52W</text>
    <rect x="${cx - 47}" y="${cy + 24}" width="94" height="19" rx="9.5" fill="${p.pillBg}" stroke="${p.pillStroke}" stroke-width="0.8" />
    <text x="${cx}" y="${cy + 36.8}" text-anchor="middle" fill="${p.apricot}" font-size="9.2" font-weight="700" letter-spacing="0.1em">${telemetry.currentStreak}D STREAK</text>

    <!-- Left Astronomical Margin Panel (Frameless) -->
    <circle cx="42" cy="60.5" r="2.9" fill="${p.apricot}" />
    <text x="53" y="64" fill="${p.inkMuted}" font-size="10.8" font-weight="600" letter-spacing="0.16em">04 · 52-WEEK PULSAR</text>
    <text x="38" y="108" class="serif" fill="${p.ink}" font-size="30" font-style="italic" font-weight="600">Orbital Cadence</text>
    <text x="38" y="132" class="sans" fill="${p.inkMuted}" font-size="12.5">364-day contribution field mapped</text>
    <text x="38" y="150" class="sans" fill="${p.inkMuted}" font-size="12.5">across 52 azimuths &amp; 7 tracks.</text>

    <line x1="38" y1="176" x2="262" y2="176" stroke="${p.hairline}" stroke-width="1" />
    <text x="38" y="200" fill="${p.inkSubtle}" font-size="10.2" font-weight="600" letter-spacing="0.14em">PEAK DAY</text>
    <text x="38" y="227" class="serif" fill="${p.ink}" font-size="27" font-weight="700">${maxCount} <tspan class="sans" font-size="11.5" fill="${p.inkMuted}">commits</tspan></text>

    <text x="166" y="200" fill="${p.inkSubtle}" font-size="10.2" font-weight="600" letter-spacing="0.14em">ACTIVE DAYS</text>
    <text x="166" y="227" class="serif" fill="${p.ink}" font-size="27" font-weight="700">${activeDays}<tspan class="sans" font-size="11.5" fill="${p.inkMuted}"> / 364</tspan></text>

    <line x1="38" y1="254" x2="262" y2="254" stroke="${p.hairline}" stroke-width="1" />
    <text x="38" y="294.5" fill="${p.inkSubtle}" font-size="10" font-weight="600" letter-spacing="0.12em">LOW</text>
    ${legendDots}
    <text x="184" y="294.5" fill="${p.inkSubtle}" font-size="10" font-weight="600" letter-spacing="0.12em">PEAK</text>

    <!-- Right Language and Last Signal Margin Panel (Frameless) -->
    <circle cx="724" cy="60.5" r="2.9" fill="${p.violet}" />
    <text x="735" y="64" fill="${p.inkMuted}" font-size="10.8" font-weight="600" letter-spacing="0.16em">LANGUAGE SPECTRUM</text>
    ${langBars}

    <line x1="720" y1="296" x2="948" y2="296" stroke="${p.hairline}" stroke-width="1" />
    <text x="720" y="317" fill="${p.inkSubtle}" font-size="10.2" font-weight="600" letter-spacing="0.14em">LAST SIGNAL</text>
    <text x="948" y="317" text-anchor="end" fill="${p.emerald}" font-size="10.2" font-weight="600">${esc(telemetry.latestCommit.when.toUpperCase())}</text>
    <text x="720" y="338" fill="${p.apricot}" font-size="12" font-weight="600">${esc(lastCommitLines[0] ?? telemetry.latestCommit.repo)}</text>
  `;

  return wrapSvgV7(W, H, `360° Celestial Pulsar Dial — ${p.tone}`, defs, body);
}

// ============================================================================
// ROW 6 — MINIMALIST EDITORIAL COLOPHON FOOTER (1000 x 86, trimmed tight)
// ============================================================================

function renderFooter(config: ProfileConfig, p: Palette): string {
  const W = 1000;
  const H = 86;
  const prefix = `ft-${p.tone}`;
  const resumeUrl = config.identity.resumeUrl?.trim() ?? "";
  const resumeLocked = config.identity.resumeLocked !== false || !resumeUrl;

  const pillX = 764;
  const pillY = 32;
  const pillW = 204;
  const pillH = 40;

  const defs = `
    <linearGradient id="${prefix}-line" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.apricot}" stop-opacity="0.15" />
      <stop offset="35%" stop-color="${p.topRimMid}" stop-opacity="0.82" />
      <stop offset="70%" stop-color="${p.violet}" stop-opacity="0.62" />
      <stop offset="100%" stop-color="${p.violet}" stop-opacity="0.12" />
    </linearGradient>
    <linearGradient id="${prefix}-cta" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.glassTop}" stop-opacity="${p.tone === "dark" ? 0.92 : 1}" />
      <stop offset="100%" stop-color="${p.glassBottom}" stop-opacity="${p.tone === "dark" ? 0.96 : 1}" />
    </linearGradient>
    <linearGradient id="${prefix}-cta-locked" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.tone === "dark" ? "#1E2438" : "#F1EFEA"}" stop-opacity="${p.tone === "dark" ? 0.72 : 0.94}" />
      <stop offset="100%" stop-color="${p.tone === "dark" ? "#141826" : "#E8E4DC"}" stop-opacity="${p.tone === "dark" ? 0.84 : 0.98}" />
    </linearGradient>
  `;

  const ctaPill = resumeLocked
    ? `
      <!-- Frosted Locked Resume Pill -->
      <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="20" fill="url(#${prefix}-cta-locked)" stroke="${p.border}" stroke-width="1" />
      <line x1="${pillX + 20}" y1="${pillY + 0.75}" x2="${pillX + pillW - 20}" y2="${pillY + 0.75}" stroke="${p.topRimMid}" stroke-opacity="${p.tone === "dark" ? 0.20 : 0.65}" stroke-width="0.9" />
      <g transform="translate(${pillX + 30}, ${pillY + 12.5})">
        <path d="M 3 7 V 4.4 A 3.5 3.5 0 0 1 10 4.4 V 7" fill="none" stroke="${p.inkMuted}" stroke-width="1.35" stroke-linecap="round" />
        <rect x="1.2" y="7" width="10.6" height="8" rx="2" fill="${p.pillBg}" stroke="${p.inkMuted}" stroke-width="1.25" />
        <circle cx="6.5" cy="11" r="1.15" fill="${p.inkMuted}" />
      </g>
      <text x="${pillX + 51}" y="${pillY + 23.5}" fill="${p.inkMuted}" font-size="9.8" font-weight="600" letter-spacing="0.1em">RESUME · LOCKED</text>
    `
    : `
      <!-- Frosted Liquid-Silver Resume CTA Pill -->
      <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="20" fill="url(#${prefix}-cta)" stroke="${p.topRimMid}" stroke-width="1.15" />
      <line x1="${pillX + 20}" y1="${pillY + 0.75}" x2="${pillX + pillW - 20}" y2="${pillY + 0.75}" stroke="${p.topRimMid}" stroke-width="1.15" />
      <text x="${pillX + pillW / 2}" y="${pillY + 23.5}" text-anchor="middle" fill="${p.apricot}" font-size="10.5" font-weight="700" letter-spacing="0.16em">RESUME ↗</text>
    `;

  const body = `
    <line x1="16" y1="6" x2="${W - 16}" y2="6" stroke="url(#${prefix}-line)" stroke-width="1" />

    <circle cx="36" cy="26.5" r="2.9" fill="${p.emerald}">
      <animate attributeName="opacity" values="1;0.4;1" dur="2.6s" repeatCount="indefinite" />
    </circle>
    <text x="48" y="30" fill="${p.inkMuted}" font-size="10.5" font-weight="600" letter-spacing="0.18em">05 · OPEN TRANSMISSION</text>
    <text x="32" y="66" class="serif" fill="${p.ink}" font-size="22.5" font-style="italic" font-weight="600">Building software where craft meets systems.</text>

    ${ctaPill}
  `;

  return wrapSvgV7(W, H, `Open Transmission Footer — ${p.tone}`, defs, body);
}

// ============================================================================
// ROW 6B — 4-IN-A-ROW FROSTED GLASS LINK PLATES (242 x 64, width="24%")
// ============================================================================

function renderLinkPlate(
  kind: LinkKind,
  label: string,
  sublabel: string,
  p: Palette,
  locked = false,
): string {
  const W = 242;
  const H = 64;
  const prefix = `lk-${kind}-${p.tone}`;

  let iconSvg = "";
  let accent = p.apricot;
  if (kind === "linkedin") {
    accent = p.tone === "dark" ? "#7DD3FC" : "#0369A1";
    iconSvg = `
      <rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="${accent}" stroke-width="1.6" />
      <circle cx="8.3" cy="8.4" r="1.25" fill="${accent}" />
      <line x1="8.3" y1="10.8" x2="8.3" y2="16" stroke="${accent}" stroke-width="1.7" stroke-linecap="round" />
      <path d="M 11.8 16 V 10.8 M 11.8 12.6 C 12.4 10.8 16 10.8 16 13.1 V 16" fill="none" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" />
    `;
  } else if (kind === "email") {
    accent = p.apricot;
    iconSvg = `
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" fill="none" stroke="${accent}" stroke-width="1.6" />
      <polyline points="4,7 12,13.2 20,7" fill="none" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
    `;
  } else if (kind === "portfolio") {
    accent = locked ? p.inkMuted : p.coral;
    if (locked) {
      iconSvg = `
        <circle cx="11" cy="11.5" r="7.5" fill="none" stroke="${accent}" stroke-width="1.45" stroke-opacity="0.82" />
        <ellipse cx="11" cy="11.5" rx="3.4" ry="7.5" fill="none" stroke="${accent}" stroke-width="1.1" stroke-opacity="0.68" />
        <line x1="3.8" y1="11.5" x2="18.2" y2="11.5" stroke="${accent}" stroke-width="1.1" stroke-opacity="0.68" />
        <g transform="translate(13.5, 11.5)">
          <circle cx="4.5" cy="4.8" r="5.6" fill="${p.tone === "dark" ? "#151A2C" : "#F0ECE5"}" />
          <path d="M 2.3 4.2 V 2.8 A 2.2 2.2 0 0 1 6.7 2.8 V 4.2" fill="none" stroke="${accent}" stroke-width="1.2" stroke-linecap="round" />
          <rect x="1.2" y="4.2" width="6.6" height="5" rx="1.3" fill="${p.pillBg}" stroke="${accent}" stroke-width="1.15" />
        </g>
      `;
    } else {
      iconSvg = `
        <circle cx="12" cy="12" r="8.2" fill="none" stroke="${accent}" stroke-width="1.6" />
        <ellipse cx="12" cy="12" rx="3.6" ry="8.2" fill="none" stroke="${accent}" stroke-width="1.2" />
        <line x1="4" y1="12" x2="20" y2="12" stroke="${accent}" stroke-width="1.2" />
      `;
    }
  } else {
    accent = p.violet;
    iconSvg = `
      <polygon points="12,3.5 20,8 20,16 12,20.5 4,16 4,8" fill="none" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round" />
      <polyline points="4.5,8.2 12,12.4 19.5,8.2" fill="none" stroke="${accent}" stroke-width="1.25" />
      <line x1="12" y1="12.4" x2="12" y2="20" stroke="${accent}" stroke-width="1.25" />
    `;
  }

  const defs = `
    <linearGradient id="${prefix}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${locked ? (p.tone === "dark" ? "#1A2033" : "#F3F1EC") : p.glassTop}" stop-opacity="${locked ? (p.tone === "dark" ? 0.68 : 0.90) : (p.tone === "dark" ? 0.86 : 0.96)}" />
      <stop offset="100%" stop-color="${locked ? (p.tone === "dark" ? "#121726" : "#EAE6DE") : p.glassBottom}" stop-opacity="${locked ? (p.tone === "dark" ? 0.78 : 0.95) : (p.tone === "dark" ? 0.92 : 0.98)}" />
    </linearGradient>
    <filter id="${prefix}-sh" x="-10%" y="-25%" width="120%" height="170%">
      <feDropShadow dx="0" dy="${p.tone === "dark" ? 4 : 3}" stdDeviation="${p.tone === "dark" ? 6 : 4}" flood-color="${p.shadowColor}" flood-opacity="${locked ? (p.tone === "dark" ? 0.24 : 0.05) : (p.tone === "dark" ? 0.35 : 0.08)}" />
    </filter>
  `;

  const body = `
    <g filter="url(#${prefix}-sh)">
      <rect x="4" y="4" width="234" height="56" rx="12" fill="url(#${prefix}-bg)" stroke="${locked ? p.hairline : p.border}" stroke-width="1" />
    </g>
    <line x1="16" y1="4.75" x2="226" y2="4.75" stroke="${p.topRimMid}" stroke-opacity="${locked ? (p.tone === "dark" ? 0.18 : 0.55) : (p.tone === "dark" ? 0.48 : 0.95)}" stroke-width="${locked ? 0.85 : 1}" />

    <rect x="13" y="17" width="30" height="30" rx="8" fill="${p.pillBg}" stroke="${locked ? p.hairline : p.pillStroke}" stroke-width="0.85" />
    <g transform="translate(18, 22) scale(0.83)">
      ${iconSvg}
    </g>

    <text x="51" y="29" fill="${locked ? p.inkMuted : p.ink}" font-size="11.5" font-weight="700" letter-spacing="0.1em">${esc(label)}</text>
    <text x="51" y="45.5" class="${locked ? "" : "sans"}" fill="${locked ? p.inkSubtle : p.inkMuted}" font-size="${locked ? "8.8" : "9.5"}"${locked ? ' font-weight="600" letter-spacing="0.04em"' : ""}>${esc(sublabel)}</text>
    ${locked ? "" : `<text x="225" y="36" text-anchor="end" fill="${accent}" font-size="13" font-weight="700">↗</text>`}
  `;

  return wrapSvgV7(W, H, `${label} — ${p.tone}`, defs, body);
}

// ============================================================================
// NATIVE GITHUB <picture> HELPER
// ============================================================================

function pictureTag(
  darkPath: string,
  lightPath: string,
  widthAttr: string,
  alt: string,
  heightAttr?: string,
): string {
  const h = heightAttr ? ` height="${heightAttr}"` : "";
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${darkPath}" /><source media="(prefers-color-scheme: light)" srcset="${lightPath}" /><img src="${darkPath}" width="${widthAttr}"${h} alt="${esc(alt)}" /></picture>`;
}

function formatPortfolioSublabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  }
}

// ============================================================================
// THEME COMPILER EXPORT
// ============================================================================

export const twilightNeuronTheme: ThemeCompiler = {
  id: "v7-twilight-neuron",
  name: "TWILIGHT NEURON",
  subtitle:
    "Editorial Bento · Dual-Reality WebGL + Neural Stack Orbit + 360° Celestial Pulsar Dial",
  badge: "EDITION 07",
  supportsShapeshift: true,

  compile(
    config: ProfileConfig,
    telemetry: TelemetrySnapshot,
    mode: RenderMode,
  ): CompiledTheme {
    const assets: CompiledAsset[] = [];
    const tones: ThemeTone[] = ["dark", "light"];

    // Hydrate every unlocked live project card dynamically from GitHub GraphQL repoStats
    const projects = config.projects[mode].map((proj) => {
      if (mode !== "live" || proj.status === "LOCKED" || !telemetry.repoStats) {
        return proj;
      }
      const repoSlug =
        proj.repoUrl
          .split("?")[0]
          ?.split("/")
          .filter(Boolean)
          .pop()
          ?.toLowerCase() ?? proj.id.toLowerCase();
      const liveRepo = telemetry.repoStats[repoSlug];
      if (!liveRepo) return proj;
      return {
        ...proj,
        stars: liveRepo.stars,
        language: liveRepo.language,
        lastSignal: liveRepo.lastSignal,
      };
    });

    const unlockedCount = projects.filter((pr) => pr.status !== "LOCKED").length;

    const slot02 = projects[1];
    const slot03 = projects[2];
    const slot04 = projects[3];
    const slot05 = projects[4];
    const slot06 = projects[5];

    const resumeUrl = config.identity.resumeUrl?.trim() ?? "";
    const resumeLocked = config.identity.resumeLocked !== false || !resumeUrl;
    const portfolioUrl = config.identity.portfolioUrl?.trim() ?? "";
    const portfolioLocked =
      config.identity.portfolioLocked !== false || !portfolioUrl;

    const linkSpecs: Array<{
      kind: LinkKind;
      label: string;
      sublabel: string;
      href: string;
      locked: boolean;
    }> = [
      {
        kind: "linkedin",
        label: "LINKEDIN",
        sublabel: "/in/sarit-bose",
        href: config.identity.linkedinUrl,
        locked: false,
      },
      {
        kind: "email",
        label: "EMAIL",
        sublabel: config.identity.email.replace(/^mailto:/, ""),
        href: config.identity.email,
        locked: false,
      },
      {
        kind: "portfolio",
        label: "PORTFOLIO",
        sublabel: portfolioLocked
          ? "COMING SOON · LOCKED"
          : formatPortfolioSublabel(portfolioUrl),
        href: portfolioLocked ? "" : portfolioUrl,
        locked: portfolioLocked,
      },
      {
        kind: "repos",
        label: "ALL REPOS",
        sublabel: `github.com/${config.identity.handle}`,
        href: `${config.identity.githubUrl}?tab=repositories`,
        locked: false,
      },
    ];

    for (const tone of tones) {
      const p = PALETTES[tone];

      assets.push({
        path: `assets/bento-manifesto-${tone}.svg`,
        content: renderManifestoPanel(telemetry, mode, p),
      });
      assets.push({
        path: `assets/bento-island-${tone}.svg`,
        content: renderIslandPod(config, telemetry, p),
      });
      assets.push({
        path: `assets/stack-galaxy-${tone}.svg`,
        content: renderStackGalaxy(config, p),
      });
      assets.push({
        path: `assets/projects-header-${tone}.svg`,
        content: renderProjectsHeader(unlockedCount, projects.length, p),
      });

      for (const s of [slot02, slot03, slot04]) {
        if (!s) continue;
        assets.push({
          path: `assets/project-${s.slot}-${tone}.svg`,
          content: renderVerticalProjectCard(s, p),
        });
      }

      for (const s of [slot05, slot06]) {
        if (!s) continue;
        assets.push({
          path: `assets/project-${s.slot}-${tone}.svg`,
          content: renderLandscapeProjectCard(s, p),
        });
      }

      assets.push({
        path: `assets/pulsar-dial-${tone}.svg`,
        content: renderPulsarDial(telemetry, p),
      });
      assets.push({
        path: `assets/footer-${tone}.svg`,
        content: renderFooter(config, p),
      });

      for (const lk of linkSpecs) {
        assets.push({
          path: `assets/links/${lk.kind}-${tone}.svg`,
          content: renderLinkPlate(lk.kind, lk.label, lk.sublabel, p, lk.locked),
        });
      }
    }

    const wrapProjectCard = (s: ProjectSlot, widthAttr: string): string => {
      const pic = pictureTag(
        `./assets/project-${s.slot}-dark.svg`,
        `./assets/project-${s.slot}-light.svg`,
        widthAttr,
        `${s.title} — ${s.subtitle}`,
      );
      return s.status === "LOCKED"
        ? pic
        : `<a href="${esc(s.repoUrl)}">${pic}</a>`;
    };

    // Zero inter-tag whitespace guarantees no inline-space wrapping down to 320px
    const row4bHtml = [slot02, slot03, slot04]
      .filter((s): s is ProjectSlot => Boolean(s))
      .map((s) => wrapProjectCard(s, "32.2%"))
      .join("");

    const row4cHtml = [slot05, slot06]
      .filter((s): s is ProjectSlot => Boolean(s))
      .map((s) => wrapProjectCard(s, "48.6%"))
      .join("");

    const linksRowHtml = linkSpecs
      .map((lk) => {
        const pic = pictureTag(
          `./assets/links/${lk.kind}-dark.svg`,
          `./assets/links/${lk.kind}-light.svg`,
          "24%",
          lk.label,
        );
        return lk.locked || !lk.href
          ? pic
          : `<a href="${esc(lk.href)}">${pic}</a>`;
      })
      .join("");

    const flagshipUrl =
      projects[0]?.repoUrl ?? "https://github.com/saritbose/Nyz-OS";
    const latestCommitUrl = `https://github.com/${telemetry.latestCommit.repo}`;
    const footerPic = pictureTag(
      "./assets/footer-dark.svg",
      "./assets/footer-light.svg",
      "100%",
      resumeLocked
        ? "Open Transmission — Resume Locked"
        : "Open Transmission — View Resume",
    );
    const footerHtml = resumeLocked
      ? footerPic
      : `<a href="${esc(resumeUrl)}">${footerPic}</a>`;

    const readme = `<p align="center">${pictureTag("./assets/hero-neuron-dark.webp", "./assets/hero-neuron-light.webp", "100%", "SARIT BOSE — Twilight Neuron Hero")}</p>

<p align="center">${pictureTag("./assets/bento-manifesto-dark.svg", "./assets/bento-manifesto-light.svg", "60.4%", "Philosophy and Live Engineering Telemetry")}<a href="${esc(latestCommitUrl)}">${pictureTag("./assets/bento-island-dark.svg", "./assets/bento-island-light.svg", "36.8%", "Live Commit and Active Quest Pod")}</a></p>

<p align="center">${pictureTag("./assets/stack-galaxy-dark.svg", "./assets/stack-galaxy-light.svg", "100%", "Neural Galaxy Stack Map")}</p>

<p align="center">${pictureTag("./assets/projects-header-dark.svg", "./assets/projects-header-light.svg", "100%", "Selected Works Header")}</p>

<p align="center"><a href="${esc(flagshipUrl)}">${pictureTag("./assets/nyz-spotlight-dark.webp", "./assets/nyz-spotlight-light.webp", "100%", "NYZ OS — Flagship Live Spotlight")}</a></p>

<p align="center">${row4bHtml}</p>

<p align="center">${row4cHtml}</p>

<p align="center">${pictureTag("./assets/pulsar-dial-dark.svg", "./assets/pulsar-dial-light.svg", "100%", "360-Degree Celestial Pulsar Contribution Dial")}</p>

<p align="center">${footerHtml}<br/>${linksRowHtml}</p>

<p align="center"><sub>Built with TypeScript, Three.js &amp; GitHub Actions</sub></p>
`;

    return {
      id: this.id,
      name: this.name,
      subtitle: this.subtitle,
      badge: this.badge,
      supportsShapeshift: this.supportsShapeshift,
      readme,
      assets,
    };
  },
};
