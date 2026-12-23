import {
  buildWavePath,
  dropShadowFilter,
  esc,
  glowFilter,
  gridPattern,
  sheenGradient,
  studioGrainFilter,
  wrapSvg,
} from "./svg-primitives";
import type { ProjectSlot } from "./types";

interface CartridgePalette {
  accent: string;
  secondary: string;
  glow: string;
  artBgTop: string;
  artBgBottom: string;
  artKind: "nyz" | "saas" | "ai" | "systems" | "oss" | "forge";
}

const PALETTES: Record<string, CartridgePalette> = {
  "nyz-os": {
    accent: "#FF6B2B",
    secondary: "#38BDF8",
    glow: "#FF6B2B",
    artBgTop: "#16111F",
    artBgBottom: "#070914",
    artKind: "nyz",
  },
  "slot-saas": {
    accent: "#10B981",
    secondary: "#38BDF8",
    glow: "#10B981",
    artBgTop: "#081F1D",
    artBgBottom: "#050914",
    artKind: "saas",
  },
  "slot-ai": {
    accent: "#C084FC",
    secondary: "#38BDF8",
    glow: "#A855F7",
    artBgTop: "#1A0F30",
    artBgBottom: "#060816",
    artKind: "ai",
  },
  "slot-systems": {
    accent: "#F59E0B",
    secondary: "#FB7185",
    glow: "#F59E0B",
    artBgTop: "#21150B",
    artBgBottom: "#070912",
    artKind: "systems",
  },
  "slot-oss": {
    accent: "#38BDF8",
    secondary: "#34D399",
    glow: "#38BDF8",
    artBgTop: "#0B1C2E",
    artBgBottom: "#050814",
    artKind: "oss",
  },
  "profile-forge": {
    accent: "#818CF8",
    secondary: "#38BDF8",
    glow: "#818CF8",
    artBgTop: "#121533",
    artBgBottom: "#050814",
    artKind: "forge",
  },
};

function getPalette(id: string): CartridgePalette {
  const found = PALETTES[id];
  if (found) return found;
  return PALETTES["profile-forge"]!;
}

function langDotColor(language?: string): string {
  switch ((language ?? "").toLowerCase()) {
    case "typescript":
      return "#3178C6";
    case "python":
      return "#FACC15";
    case "javascript":
      return "#F7DF1E";
    default:
      return "#38BDF8";
  }
}

function wrapTwoLines(text: string, maxChars = 37): [string, string] {
  const words = text.trim().split(/\s+/);
  let line1 = "";
  let line2 = "";

  for (const word of words) {
    if (!line2 && (line1 ? `${line1} ${word}` : word).length <= maxChars) {
      line1 = line1 ? `${line1} ${word}` : word;
    } else {
      const candidate = line2 ? `${line2} ${word}` : word;
      if (candidate.length <= maxChars - 1) {
        line2 = candidate;
      } else {
        line2 = `${line2.replace(/[.,;:\s]+$/, "")}...`;
        break;
      }
    }
  }
  return [line1, line2];
}

function cartridgeShellPath(
  x: number,
  y: number,
  w: number,
  h: number,
  cut = 28,
  r = 14,
): string {
  const x2 = x + w;
  const y2 = y + h;
  return [
    `M ${x + r} ${y}`,
    `H ${x2 - cut}`,
    `L ${x2} ${y + cut}`,
    `V ${y2 - r}`,
    `Q ${x2} ${y2} ${x2 - r} ${y2}`,
    `H ${x + r}`,
    `Q ${x} ${y2} ${x} ${y2 - r}`,
    `V ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    "Z",
  ].join(" ");
}

// ============================================================================
// 6 BESPOKE ANIMATED COVER ART ILLUSTRATIONS (284 x 166 artwork frame)
// ============================================================================

function renderCoverArt(
  kind: CartridgePalette["artKind"],
  pal: CartridgePalette,
): string {
  switch (kind) {
    case "nyz": {
      const w1 = buildWavePath(44, 152, 118, 12, 2.5, 0, 36);
      const w2 = buildWavePath(44, 152, 118, 12, 2.5, Math.PI, 36);
      return `
            <!-- Floating Chaos-Tilted Web OS Windows -->
            <g transform="rotate(-7 104 116)">
              <rect x="34" y="64" width="140" height="106" rx="7" fill="#0B1224" fill-opacity="0.94" stroke="#38BDF8" stroke-width="1.2" />
              <rect x="34" y="64" width="140" height="18" rx="7" fill="#132240" />
              <circle cx="44" cy="73" r="2.4" fill="#FF6B2B" />
              <circle cx="53" cy="73" r="2.4" fill="#F59E0B" />
              <circle cx="62" cy="73" r="2.4" fill="#10B981" />
              <text x="74" y="76" font-size="7.5" fill="#7DD3FC" letter-spacing="1">NYZ://SYNTH</text>
              <path d="${w1}" fill="none" stroke="#FF6B2B" stroke-width="2" filter="url(#cart-glow)">
                <animate attributeName="d" values="${w1};${w2};${w1}" dur="2.2s" repeatCount="indefinite" />
              </path>
              <line x1="44" y1="96" x2="112" y2="96" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round" />
              <line x1="44" y1="106" x2="148" y2="106" stroke="#94A3B8" stroke-opacity="0.6" stroke-width="2" stroke-linecap="round" />
              <line x1="44" y1="116" x2="96" y2="116" stroke="#A855F7" stroke-width="2" stroke-linecap="round" />
            </g>
    
            <!-- Secondary Tilted Terminal Window -->
            <g transform="rotate(6 226 112)">
              <rect x="156" y="74" width="128" height="86" rx="6" fill="#0A0E1B" fill-opacity="0.95" stroke="#FF6B2B" stroke-width="1.2" />
              <rect x="156" y="74" width="128" height="16" rx="6" fill="#211412" />
              <text x="164" y="85" font-size="7.2" font-weight="700" fill="#FF6B2B">0G CHAOS // ON</text>
              <text x="164" y="106" font-size="8" fill="#38BDF8">$ gravity zero</text>
              <text x="164" y="120" font-size="7.5" fill="#94A3B8">&gt; OPFS mounted</text>
              <text x="164" y="134" font-size="7.5" fill="#10B981">&gt; 60fps AABB ok</text>
              <rect x="164" y="142" width="7" height="9" fill="#FF6B2B">
                <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" />
              </rect>
            </g>
    
            <!-- Tiny Pixel Desktop Daemon Sprite -->
            <g transform="translate(248, 174)">
              <rect x="6" y="0" width="2" height="2" fill="#FF6B2B" />
              <rect x="2" y="2" width="10" height="2" fill="#E2E8F0" />
              <rect x="0" y="4" width="14" height="8" fill="#E2E8F0" />
              <rect x="2" y="12" width="3" height="3" fill="#E2E8F0" />
              <rect x="9" y="12" width="3" height="3" fill="#E2E8F0" />
              <rect x="2" y="6" width="10" height="4" fill="#050814" />
              <rect x="4" y="7" width="2" height="2" fill="#38BDF8" />
              <rect x="8" y="7" width="2" height="2" fill="#38BDF8" />
            </g>
          `;
    }

    case "saas": {
      return `
            <!-- Multi-Tenant SaaS Live Telemetry Window -->
            <rect x="34" y="58" width="252" height="136" rx="9" fill="#071318" stroke="#10B981" stroke-opacity="0.55" stroke-width="1.1" />
            <line x1="34" y1="80" x2="286" y2="80" stroke="#133130" />
            <circle cx="48" cy="69" r="3" fill="#10B981" filter="url(#cart-glow)" />
            <text x="58" y="72" font-size="7.8" font-weight="700" fill="#A7F3D0" letter-spacing="1.2">PULSEGRID // TENANT TELEMETRY</text>
            <text x="274" y="72" text-anchor="end" font-size="7.5" fill="#38BDF8">99.98%</text>
    
            <!-- Left Tenant Shards -->
            <rect x="44" y="90" width="66" height="24" rx="4" fill="#0A1E24" stroke="#10B981" stroke-opacity="0.4" />
            <text x="52" y="105" font-size="7.5" fill="#6EE7B7">AUTH · RLS</text>
            <rect x="44" y="120" width="66" height="24" rx="4" fill="#0A1E24" stroke="#38BDF8" stroke-opacity="0.4" />
            <text x="52" y="135" font-size="7.5" fill="#7DD3FC">PG · POOL</text>
            <rect x="44" y="150" width="66" height="24" rx="4" fill="#0A1E24" stroke="#F59E0B" stroke-opacity="0.4" />
            <text x="52" y="165" font-size="7.5" fill="#FDE68A">STRIPE · OK</text>
    
            <!-- Right Animated Revenue / Latency Spline -->
            <rect x="120" y="90" width="154" height="84" rx="5" fill="#050D12" stroke="#133130" />
            <line x1="128" y1="118" x2="266" y2="118" stroke="#103030" stroke-dasharray="3 3" />
            <line x1="128" y1="146" x2="266" y2="146" stroke="#103030" stroke-dasharray="3 3" />
            <path d="M 128 162 C 154 156, 166 132, 192 128 C 216 124, 232 104, 266 98 L 266 168 L 128 168 Z" fill="#10B981" fill-opacity="0.18" />
            <path d="M 128 162 C 154 156, 166 132, 192 128 C 216 124, 232 104, 266 98" fill="none" stroke="#10B981" stroke-width="2" filter="url(#cart-glow)" />
            <circle cx="266" cy="98" r="3.5" fill="#FFFFFF" filter="url(#cart-glow)">
              <animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite" />
            </circle>
          `;
    }

    case "ai": {
      const nodes = [
        { cx: 74, cy: 90, r: 4.5, c: "#38BDF8" },
        { cx: 66, cy: 148, r: 4, c: "#C084FC" },
        { cx: 142, cy: 76, r: 5, c: "#E879F9" },
        { cx: 158, cy: 128, r: 7.5, c: "#FFFFFF" },
        { cx: 132, cy: 174, r: 4, c: "#38BDF8" },
        { cx: 236, cy: 86, r: 4.8, c: "#C084FC" },
        { cx: 254, cy: 136, r: 4.2, c: "#38BDF8" },
        { cx: 222, cy: 176, r: 4.5, c: "#F59E0B" },
      ];
      const links = [
        [0, 2],
        [0, 3],
        [1, 3],
        [1, 4],
        [2, 3],
        [2, 5],
        [3, 4],
        [3, 5],
        [3, 6],
        [3, 7],
        [5, 6],
        [6, 7],
      ];
      const linkMarkup = links
        .map(([a, b]) => {
          const n1 = nodes[a!]!;
          const n2 = nodes[b!]!;
          return `<line x1="${n1.cx}" y1="${n1.cy}" x2="${n2.cx}" y2="${n2.cy}" stroke="#A855F7" stroke-opacity="0.45" stroke-width="1.2" />`;
        })
        .join("");
      const nodeMarkup = nodes
        .map(
          (
            n,
            idx,
          ) => `<circle cx="${n.cx}" cy="${n.cy}" r="${n.r}" fill="${n.c}" filter="url(#cart-glow)">
                <animate attributeName="opacity" values="0.55;1;0.55" dur="${(2.1 + idx * 0.25).toFixed(2)}s" repeatCount="indefinite" />
              </circle>`,
        )
        .join("");

      return `
            <!-- Vector Embedding Orbital Field -->
            <ellipse cx="158" cy="128" rx="96" ry="44" fill="none" stroke="#C084FC" stroke-opacity="0.28" stroke-dasharray="4 5" transform="rotate(-14 158 128)" />
            <ellipse cx="158" cy="128" rx="68" ry="30" fill="none" stroke="#38BDF8" stroke-opacity="0.35" transform="rotate(18 158 128)" />
            <circle cx="158" cy="128" r="24" fill="#A855F7" fill-opacity="0.22" />
            ${linkMarkup}
            <!-- Live Semantic Retrieval Pulse -->
            <circle r="3.4" fill="#38BDF8" filter="url(#cart-glow)">
              <animateMotion dur="2.6s" repeatCount="indefinite" path="M 74 90 L 158 128 L 254 136" />
            </circle>
            <circle r="3" fill="#FDE68A" filter="url(#cart-glow)">
              <animateMotion dur="3.1s" repeatCount="indefinite" path="M 66 148 L 158 128 L 236 86" />
            </circle>
            ${nodeMarkup}
            <rect x="34" y="182" width="112" height="16" rx="4" fill="#0B0E22" stroke="#C084FC" stroke-opacity="0.5" />
            <text x="42" y="193" font-size="7.4" fill="#E9D5FF" letter-spacing="1">COSINE: 0.94 · HNSW</text>
          `;
    }

    case "systems": {
      const lanes = [
        { y: 88, col: "#F59E0B", dur: "1.9s", delay: "0s" },
        { y: 126, col: "#FB7185", dur: "2.3s", delay: "-0.8s" },
        { y: 164, col: "#38BDF8", dur: "2.1s", delay: "-1.3s" },
      ];
      const laneMarkup = lanes
        .map((l, idx) => {
          const path = `M 58 ${l.y} H 256`;
          return `<g>
                <path d="${path}" fill="none" stroke="#2D231B" stroke-width="8" stroke-linecap="round" />
                <path d="${path}" fill="none" stroke="${l.col}" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="6 5" />
                <rect x="34" y="${l.y - 12}" width="26" height="24" rx="5" fill="#17120D" stroke="${l.col}" stroke-width="1.2" />
                <text x="47" y="${l.y + 3}" text-anchor="middle" font-size="7.5" font-weight="700" fill="${l.col}">Q${idx + 1}</text>
                <rect x="256" y="${l.y - 12}" width="28" height="24" rx="5" fill="#17120D" stroke="${l.col}" stroke-width="1.2" />
                <text x="270" y="${l.y + 3}" text-anchor="middle" font-size="7.2" fill="#F8FAFC">W${idx + 1}</text>
                <circle r="4" fill="${l.col}" filter="url(#cart-glow)">
                  <animateMotion dur="${l.dur}" begin="${l.delay}" repeatCount="indefinite" path="${path}" />
                </circle>
                <circle r="2.6" fill="#FFFFFF">
                  <animateMotion dur="${l.dur}" begin="${(parseFloat(l.delay) - 0.95).toFixed(2)}s" repeatCount="indefinite" path="${path}" />
                </circle>
              </g>`;
        })
        .join("");

      return `
            <!-- Central Redis Stream Router Hub -->
            <text x="160" y="64" text-anchor="middle" font-size="7.8" font-weight="700" fill="#FDE68A" letter-spacing="1.6">EVENT PIPELINE // 12K REQ/S</text>
            ${laneMarkup}
            <rect x="132" y="72" width="56" height="108" rx="8" fill="#120E0B" fill-opacity="0.92" stroke="#F59E0B" stroke-width="1.3" />
            <text x="160" y="122" text-anchor="middle" font-size="8.2" font-weight="700" fill="#F59E0B" letter-spacing="1">REDIS</text>
            <text x="160" y="135" text-anchor="middle" font-size="7.2" fill="#CBD5E1">STREAMS</text>
          `;
    }

    case "oss": {
      const branchA = "M 54 88 C 110 88, 128 126, 178 126 H 268";
      const branchB = "M 54 166 C 122 166, 148 126, 206 126 H 268";
      return `
            <!-- Illuminated Git PR Merge Graph -->
            <line x1="44" y1="126" x2="274" y2="126" stroke="#38BDF8" stroke-width="3" filter="url(#cart-glow)" />
            <path d="${branchA}" fill="none" stroke="#34D399" stroke-width="2" />
            <path d="${branchB}" fill="none" stroke="#C084FC" stroke-width="2" />
    
            <circle r="3.6" fill="#34D399" filter="url(#cart-glow)">
              <animateMotion dur="2.6s" repeatCount="indefinite" path="${branchA}" />
            </circle>
            <circle r="3.6" fill="#C084FC" filter="url(#cart-glow)">
              <animateMotion dur="3.0s" begin="-1.1s" repeatCount="indefinite" path="${branchB}" />
            </circle>
    
            <!-- Commit & Merge Nodes -->
            <circle cx="54" cy="88" r="6" fill="#07131D" stroke="#34D399" stroke-width="2" />
            <circle cx="54" cy="166" r="6" fill="#07131D" stroke="#C084FC" stroke-width="2" />
            <circle cx="96" cy="126" r="6" fill="#07131D" stroke="#38BDF8" stroke-width="2" />
            <circle cx="178" cy="126" r="7.5" fill="#34D399" stroke="#FFFFFF" stroke-width="1.6" filter="url(#cart-glow)" />
            <circle cx="248" cy="126" r="7.5" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1.6" filter="url(#cart-glow)" />
    
            <rect x="38" y="60" width="84" height="18" rx="4" fill="#071923" stroke="#34D399" stroke-opacity="0.5" />
            <text x="80" y="72" text-anchor="middle" font-size="7.4" fill="#6EE7B7">fix/edge-case</text>
    
            <rect x="192" y="154" width="82" height="18" rx="4" fill="#071923" stroke="#38BDF8" stroke-opacity="0.55" />
            <text x="233" y="166" text-anchor="middle" font-size="7.4" font-weight="700" fill="#7DD3FC">MERGED: MAIN</text>
          `;
    }

    case "forge":
    default: {
      return `
            <!-- Isometric SVG Compiler Prism & Wireframe Layers -->
            <circle cx="160" cy="126" r="56" fill="none" stroke="${pal.accent}" stroke-opacity="0.35" stroke-dasharray="6 5" />
            <circle cx="160" cy="126" r="40" fill="none" stroke="${pal.secondary}" stroke-opacity="0.55" stroke-width="1.3" stroke-dasharray="28 12" />
    
            <!-- Stacked Vector Layer Planes -->
            <g>
              <polygon points="160,136 220,162 160,188 100,162" fill="#0D1633" stroke="#38BDF8" stroke-opacity="0.65" stroke-width="1.1" />
              <polygon points="160,114 220,140 160,166 100,140" fill="#15183D" fill-opacity="0.88" stroke="#818CF8" stroke-width="1.2" />
              <polygon points="160,90 220,116 160,142 100,116" fill="#1C2454" fill-opacity="0.92" stroke="#E0F2FE" stroke-width="1.3" filter="url(#cart-glow)">
                <animateTransform attributeName="transform" type="translate" values="0,0; 0,-7; 0,0" dur="3.4s" repeatCount="indefinite" />
              </polygon>
            </g>
    
            <text x="40" y="68" font-size="7.5" fill="#A5B4FC" letter-spacing="1.2">&lt;SVG&gt; COMPILER</text>
            <text x="280" y="192" text-anchor="end" font-size="7.5" fill="#7DD3FC" letter-spacing="1.2">TS → PURE VECTOR</text>
          `;
    }
  }
}

// ============================================================================
// PHYSICAL COLLECTIBLE DATA CARTRIDGE COMPILER (320 x 410)
// ============================================================================

export function renderCollectibleCartridge(project: ProjectSlot): string {
  const pal = getPalette(project.id);
  const locked = project.status === "LOCKED";
  const accent = locked ? "#F59E0B" : pal.accent;
  const secondary = locked ? "#F43F5E" : pal.secondary;

  const shellPath = cartridgeShellPath(2, 2, 316, 406, 28, 14);
  const [desc1, desc2] = wrapTwoLines(project.description, 37);

  // Machined side grip grooves (left & right edges)
  const grips = Array.from({ length: 5 }, (_, i) => {
    const gy = 224 + i * 9;
    return `
          <rect x="2" y="${gy}" width="5" height="4" rx="1" fill="#040710" stroke="#1E2B45" stroke-width="0.6" />
          <rect x="313" y="${gy}" width="5" height="4" rx="1" fill="#040710" stroke="#1E2B45" stroke-width="0.6" />
        `;
  }).join("");

  // Metallic NVMe edge contact pins along bottom edge
  const pins = Array.from({ length: 14 }, (_, i) => {
    const px = 42 + i * 17;
    return `<rect x="${px}" y="391" width="10" height="13" rx="1.5" fill="${locked ? "#1E2430" : "url(#pin-gold)"}" stroke="${locked ? "#334155" : "#92400E"}" stroke-width="0.6" />`;
  }).join("");

  // 3 compact stack pills (fit 18..302 cleanly)
  const stackPills = project.stack
    .slice(0, 3)
    .map((tech, idx) => {
      const sx = 18 + idx * 98;
      return `<g>
            <rect x="${sx}" y="309" width="88" height="22" rx="5" fill="#060B18" stroke="${locked ? "#2D2722" : accent}" stroke-opacity="${locked ? "0.9" : "0.45"}" stroke-width="0.9" />
            <text x="${sx + 44}" y="323.5" text-anchor="middle" font-size="8.6" font-weight="600" fill="${locked ? "#94A3B8" : "#E2E8F0"}">${esc(tech)}</text>
          </g>`;
    })
    .join("");

  // Armored Blast Shutter + Laser Security Scanner overlay when LOCKED
  const vaultOverlay = locked
    ? `
          <rect x="18" y="44" width="284" height="166" rx="10" fill="#070912" fill-opacity="0.72" />
          <!-- Horizontal Armored Shutter Ribs -->
          <line x1="18" y1="78" x2="302" y2="78" stroke="#1E293B" stroke-width="1" />
          <line x1="18" y1="112" x2="302" y2="112" stroke="#1E293B" stroke-width="1" />
          <line x1="18" y1="146" x2="302" y2="146" stroke="#1E293B" stroke-width="1" />
          <line x1="18" y1="180" x2="302" y2="180" stroke="#1E293B" stroke-width="1" />
    
          <!-- Hazard Tape Accent Strips -->
          <rect x="18" y="44" width="284" height="10" fill="url(#hazard-pat)" opacity="0.75" />
          <rect x="18" y="200" width="284" height="10" fill="url(#hazard-pat)" opacity="0.75" />
    
          <!-- Sweeping Crimson/Amber Laser Security Beam -->
          <rect x="20" y="56" width="280" height="2.6" fill="#F43F5E" filter="url(#cart-glow)">
            <animate attributeName="y" values="56;194;56" dur="3.1s" repeatCount="indefinite" />
          </rect>
    
          <!-- Center Sculpted Cyber Padlock Seal -->
          <circle cx="160" cy="126" r="32" fill="#0A0D18" fill-opacity="0.92" stroke="#F59E0B" stroke-opacity="0.75" stroke-width="1.3" />
          <circle cx="160" cy="126" r="38" fill="none" stroke="#F43F5E" stroke-opacity="0.4" stroke-dasharray="6 5" />
          <path d="M 151 122 V 115 C 151 109.5 155 106 160 106 C 165 106 169 109.5 169 115 V 122" fill="none" stroke="#F59E0B" stroke-width="2.4" stroke-linecap="round" />
          <rect x="146" y="122" width="28" height="21" rx="4" fill="#1C140B" stroke="#F59E0B" stroke-width="1.8" />
          <circle cx="160" cy="131" r="2.6" fill="#F43F5E" filter="url(#cart-glow)" />
          <line x1="160" y1="133" x2="160" y2="138" stroke="#F43F5E" stroke-width="1.8" stroke-linecap="round" />
    
          <rect x="92" y="168" width="136" height="19" rx="4" fill="#1A0B10" stroke="#F43F5E" stroke-opacity="0.7" />
          <text x="160" y="180.5" text-anchor="middle" font-size="8.2" font-weight="700" fill="#FDA4AF" letter-spacing="1.4">VAULT // SEALED</text>
        `
    : "";

  // Footer Row: Live metrics vs Unlock Condition Stamp
  const footer = locked
    ? `
          <rect x="18" y="352" width="284" height="27" rx="6" fill="#19110A" stroke="#F59E0B" stroke-opacity="0.6" />
          <text x="160" y="369" text-anchor="middle" font-size="8.4" font-weight="700" fill="#FDE68A" letter-spacing="1">UNLOCK: ${esc(project.unlockCondition ?? "SHIP V1 BUILD")}</text>
        `
    : `
          <circle cx="24" cy="366" r="4" fill="${langDotColor(project.language)}" />
          <text x="34" y="369.5" font-size="9.5" fill="#CBD5E1">${esc(project.language ?? "TypeScript")}</text>
          <text x="142" y="369.5" font-size="9.5" font-weight="700" fill="#F59E0B">★ ${project.stars ?? 0}</text>
          <text x="302" y="369.5" text-anchor="end" font-size="9" font-weight="700" fill="${accent}" letter-spacing="0.8">INSPECT ↗</text>
        `;

  return wrapSvg({
    width: 320,
    height: 410,
    title: `${project.title} — Collectible Data Cartridge`,
    defs: `
          ${glowFilter("cart-glow", 3)}
          ${dropShadowFilter("cart-shadow", 6, 10, 0.5)}
          ${gridPattern("cart-grid", 16, accent, 0.08)}
          ${sheenGradient("cart-foil", "#FFFFFF", 0.16)}
          ${studioGrainFilter("cart-grain", 0.032)}
    
          <linearGradient id="shell-bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${locked ? "#11141E" : "#131D36"}" />
            <stop offset="100%" stop-color="#070B16" />
          </linearGradient>
    
          <linearGradient id="shell-rim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${accent}" stop-opacity="${locked ? "0.55" : "0.85"}" />
            <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.18" />
            <stop offset="100%" stop-color="${secondary}" stop-opacity="${locked ? "0.45" : "0.7"}" />
          </linearGradient>
    
          <linearGradient id="art-bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${pal.artBgTop}" />
            <stop offset="100%" stop-color="${pal.artBgBottom}" />
          </linearGradient>
    
          <radialGradient id="art-aura" cx="50%" cy="46%" r="58%">
            <stop offset="0%" stop-color="${pal.glow}" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#050814" stop-opacity="0" />
          </radialGradient>
    
          <linearGradient id="pin-gold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#FDE68A" />
            <stop offset="55%" stop-color="#F59E0B" />
            <stop offset="100%" stop-color="#B45309" />
          </linearGradient>
    
          <pattern id="hazard-pat" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="14" fill="#F59E0B" />
            <rect x="7" width="7" height="14" fill="#0B0D14" />
          </pattern>
        `,
    body: `
          <clipPath id="shell-clip"><path d="${shellPath}" /></clipPath>
          <clipPath id="art-clip"><rect x="18" y="44" width="284" height="166" rx="10" /></clipPath>
    
          <g clip-path="url(#shell-clip)">
            <!-- Physical Sculpted Cartridge Housing -->
            <path d="${shellPath}" fill="url(#shell-bg)" />
            <line x1="20" y1="3" x2="286" y2="3" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="1" />
    
            <!-- Top Slot Telemetry Header -->
            <rect x="18" y="14" width="84" height="20" rx="5" fill="#060B18" stroke="${accent}" stroke-opacity="0.55" />
            <text x="60" y="27.2" text-anchor="middle" font-size="8.4" font-weight="700" fill="${accent}" letter-spacing="1.2">SLOT // ${esc(project.slot)}</text>
    
            <circle cx="116" cy="24" r="3" fill="${locked ? "#F43F5E" : "#10B981"}" filter="url(#cart-glow)" />
            <text x="125" y="27.2" font-size="8.4" font-weight="700" fill="${locked ? "#FDA4AF" : "#A7F3D0"}" letter-spacing="1.2">${locked ? "SEALED" : esc(project.lastSignal ?? "LIVE")}</text>
    
            <!-- Bespoke Illustrated Cover Art Viewport -->
            <g clip-path="url(#art-clip)">
              <rect x="18" y="44" width="284" height="166" fill="url(#art-bg)" />
              <rect x="18" y="44" width="284" height="166" fill="url(#art-aura)" />
              <rect x="18" y="44" width="284" height="166" fill="url(#cart-grid)" />
              <g opacity="${locked ? "0.28" : "1"}">
                ${renderCoverArt(pal.artKind, pal)}
              </g>
              ${vaultOverlay}
            </g>
            <rect x="18" y="44" width="284" height="166" rx="10" fill="none" stroke="${accent}" stroke-opacity="${locked ? "0.45" : "0.62"}" stroke-width="1.1" />
    
            <!-- Side Grip Grooves -->
            ${grips}
    
            <!-- Typography & Metadata Zone -->
            <text x="18" y="232" font-size="8.6" font-weight="700" fill="${accent}" letter-spacing="1.5">${esc(project.subtitle.toUpperCase())}</text>
            <text x="18" y="258" font-size="21" font-weight="700" fill="${locked ? "#CBD5E1" : "#FFFFFF"}" class="sans">${esc(project.title)}</text>
    
            <text x="18" y="279" font-size="10.2" fill="#94A3B8" class="sans">${esc(desc1)}</text>
            <text x="18" y="295" font-size="10.2" fill="#94A3B8" class="sans">${esc(desc2)}</text>
    
            ${stackPills}
    
            <line x1="18" y1="344" x2="302" y2="344" stroke="#1E2D4A" stroke-width="1" />
            ${footer}
    
            <!-- Bottom Recessed Connector Well & Metallic Pins -->
            <rect x="34" y="388" width="252" height="20" rx="4" fill="#040710" stroke="#17223B" />
            ${pins}
    
            <!-- Holographic Foil Sheen Sweep (Unlocked Cartridges Only) -->
            ${locked ? "" : `<path d="${shellPath}" fill="url(#cart-foil)" pointer-events="none" />`}
    
            <rect width="320" height="410" filter="url(#cart-grain)" pointer-events="none" />
          </g>
    
          <!-- Specular Beveled Outer Shell Rim -->
          <path d="${shellPath}" fill="none" stroke="url(#shell-rim)" stroke-width="1.4" />
        `,
  });
}
