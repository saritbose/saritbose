import {
  dropShadowFilter,
  esc,
  glowFilter,
  scanlinePattern,
  studioBloomFilter,
  studioGrainFilter,
  wrapSvg,
} from "./svg-primitives";
import type { ProfileConfig, RenderMode, TelemetrySnapshot } from "./types";

// ============================================================================
// 5A — FULL-WIDTH 52-WEEK 3D NEON CONTRIBUTION CITY (1000 x 430)
// ============================================================================

export function renderContribCity52W(
  telemetry: TelemetrySnapshot,
  mode: RenderMode,
): string {
  const days = telemetry.dailyContributions;
  const maxDay = Math.max(...days, 1);

  // Low-angle cinematic axonometric projection so 52 weeks span 850px horizontally
  const ox = 148;
  const oy = 216;
  const ux = 15.2;
  const uy = 2.6;
  const vx = -12.5;
  const vy = 6.8;

  const proj = (c: number, r: number, z = 0) => ({
    x: ox + c * ux + r * vx,
    y: oy + c * uy + r * vy - z,
  });

  // Floating beveled obsidian island base underneath all 364 towers
  const pB = proj(-1.2, -1.0, 0);
  const pR = proj(52.2, -1.0, 0);
  const pF = proj(52.2, 7.2, 0);
  const pL = proj(-1.2, 7.2, 0);
  const deckThick = 14;

  const islandTop = `${pB.x.toFixed(1)},${pB.y.toFixed(1)} ${pR.x.toFixed(1)},${pR.y.toFixed(1)} ${pF.x.toFixed(1)},${pF.y.toFixed(1)} ${pL.x.toFixed(1)},${pL.y.toFixed(1)}`;
  const islandLeft = `${pL.x.toFixed(1)},${pL.y.toFixed(1)} ${pF.x.toFixed(1)},${pF.y.toFixed(1)} ${pF.x.toFixed(1)},${(pF.y + deckThick).toFixed(1)} ${pL.x.toFixed(1)},${(pL.y + deckThick).toFixed(1)}`;
  const islandRight = `${pF.x.toFixed(1)},${pF.y.toFixed(1)} ${pR.x.toFixed(1)},${pR.y.toFixed(1)} ${pR.x.toFixed(1)},${(pR.y + deckThick).toFixed(1)} ${pF.x.toFixed(1)},${(pF.y + deckThick).toFixed(1)}`;

  // Twinkling midnight sky stars
  const stars = Array.from({ length: 42 }, (_, idx) => {
    const sx = 24 + ((idx * 173 + 31) % 952);
    const sy = 92 + ((idx * 79 + 17) % 138);
    const sr = idx % 5 === 0 ? 1.5 : 0.9;
    const sc =
      idx % 7 === 0 ? "#7DD3FC" : idx % 9 === 0 ? "#D8B4FE" : "#E2E8F0";
    const dur = (2.4 + (idx % 5) * 0.7).toFixed(1);
    const begin = (-(idx % 6) * 0.5).toFixed(1);
    return `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${sc}" opacity="0.65">
          <animate attributeName="opacity" values="0.15;0.88;0.15" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" />
        </circle>`;
  }).join("");

  // Back-to-front painter's order (r: 0->6, c: 0->51) guarantees exact occlusion
  const s = 0.41;
  const hux = ux * s;
  const huy = uy * s;
  const hvx = vx * s;
  const hvy = vy * s;

  const towers: string[] = [];
  const beacons: string[] = [];
  let activeDays = 0;

  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 52; c++) {
      const count = days[c * 7 + r] ?? 0;
      if (count > 0) activeDays += 1;

      const ratio = count / maxDay;
      const h = count === 0 ? 2.8 : 7 + Math.round(Math.pow(ratio, 0.85) * 90);

      const bx = ox + c * ux + r * vx;
      const by = oy + c * uy + r * vy;

      const bX = bx - hux - hvx;
      const bY = by - huy - hvy;
      const rX = bx + hux - hvx;
      const rY = by + huy - hvy;
      const fX = bx + hux + hvx;
      const fY = by + huy + hvy;
      const lX = bx - hux + hvx;
      const lY = by - huy + hvy;

      // 5-tier cyber-metropolis architectural lighting
      let topFill = "#121E36";
      let leftFill = "#0B1325";
      let rightFill = "#070C18";

      if (count > 0) {
        if (ratio >= 0.78) {
          topFill = "#FDE68A";
          leftFill = "#F59E0B";
          rightFill = "#B45309";
        } else if (ratio >= 0.52) {
          topFill = "#E879F9";
          leftFill = "#A855F7";
          rightFill = "#581C87";
        } else if (ratio >= 0.28) {
          topFill = "#7DD3FC";
          leftFill = "#0284C7";
          rightFill = "#0C4A6E";
        } else {
          topFill = "#38BDF8";
          leftFill = "#1D4ED8";
          rightFill = "#172554";
        }
      }

      const topPts = `${bX.toFixed(1)},${(bY - h).toFixed(1)} ${rX.toFixed(1)},${(rY - h).toFixed(1)} ${fX.toFixed(1)},${(fY - h).toFixed(1)} ${lX.toFixed(1)},${(lY - h).toFixed(1)}`;
      const leftPts = `${lX.toFixed(1)},${(lY - h).toFixed(1)} ${fX.toFixed(1)},${(fY - h).toFixed(1)} ${fX.toFixed(1)},${fY.toFixed(1)} ${lX.toFixed(1)},${lY.toFixed(1)}`;
      const rightPts = `${fX.toFixed(1)},${(fY - h).toFixed(1)} ${rX.toFixed(1)},${(rY - h).toFixed(1)} ${rX.toFixed(1)},${rY.toFixed(1)} ${fX.toFixed(1)},${fY.toFixed(1)}`;

      towers.push(
        `<g><polygon points="${leftPts}" fill="${leftFill}" stroke="#040712" stroke-width="0.35" /><polygon points="${rightPts}" fill="${rightFill}" stroke="#040712" stroke-width="0.35" /><polygon points="${topPts}" fill="${topFill}" stroke="#040712" stroke-width="0.35" /></g>`,
      );

      if (ratio >= 0.82 && count > 0) {
        beacons.push(
          `<circle cx="${bx.toFixed(1)}" cy="${(by - h - 2).toFixed(1)}" r="2.6" fill="#FFFFFF" filter="url(#c52-glow)">
                <animate attributeName="opacity" values="0.35;1;0.35" dur="${(1.8 + ((c + r) % 4) * 0.4).toFixed(1)}s" repeatCount="indefinite" />
              </circle>`,
        );
      }
    }
  }

  return wrapSvg({
    width: 1000,
    height: 430,
    title: "52-Week 3D Neon Contribution Metropolis",
    defs: `
          ${glowFilter("c52-glow", 3.4)}
          ${studioBloomFilter("c52-bloom", 2.4, 8)}
          ${studioGrainFilter("c52-grain", 0.036)}
    
          <linearGradient id="c52-bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#040713" />
            <stop offset="56%" stop-color="#091128" />
            <stop offset="100%" stop-color="#04060E" />
          </linearGradient>
    
          <radialGradient id="c52-horizon" cx="56%" cy="54%" r="54%">
            <stop offset="0%" stop-color="#A855F7" stop-opacity="0.26" />
            <stop offset="48%" stop-color="#38BDF8" stop-opacity="0.14" />
            <stop offset="100%" stop-color="#040713" stop-opacity="0" />
          </radialGradient>
    
          <radialGradient id="c52-under" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.32" />
            <stop offset="55%" stop-color="#A855F7" stop-opacity="0.15" />
            <stop offset="100%" stop-color="#04060E" stop-opacity="0" />
          </radialGradient>
    
          <linearGradient id="c52-rim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.58" />
            <stop offset="50%" stop-color="#A855F7" stop-opacity="0.3" />
            <stop offset="100%" stop-color="#F59E0B" stop-opacity="0.48" />
          </linearGradient>
    
          <linearGradient id="c52-title" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#38BDF8" />
            <stop offset="55%" stop-color="#C084FC" />
            <stop offset="100%" stop-color="#F59E0B" />
          </linearGradient>
    
          <linearGradient id="c52-island" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#131E3A" />
            <stop offset="100%" stop-color="#090F22" />
          </linearGradient>
        `,
    body: `
          <clipPath id="c52-clip"><rect x="1" y="1" width="998" height="428" rx="18" /></clipPath>
          <g clip-path="url(#c52-clip)">
            <rect width="1000" height="430" fill="url(#c52-bg)" />
            <rect width="1000" height="430" fill="url(#c52-horizon)" />
            ${stars}
    
            <!-- Subtle Studio Horizon Line -->
            <line x1="28" y1="228" x2="972" y2="228" stroke="#38BDF8" stroke-opacity="0.14" stroke-dasharray="4 6" />
    
            <!-- Top Editorial Header & Live Metrics Row -->
            <text x="32" y="38" font-size="9.5" font-weight="700" fill="#38BDF8" letter-spacing="2">05 // 52-WEEK CONTRIBUTION METROPOLIS</text>
            <text x="32" y="70" font-size="25" font-weight="700" fill="#F8FAFC" class="sans">3D Neon </text>
            <text x="142" y="70" font-size="25" font-weight="700" fill="url(#c52-title)" class="sans">Skyline</text>
    
            <!-- Sculpted Top-Right Telemetry Strip -->
            <g transform="translate(528, 22)">
              <rect x="0" y="0" width="440" height="54" rx="11" fill="#081024" fill-opacity="0.88" stroke="#1E3A5F" />
              <text x="18" y="21" font-size="8.2" fill="#7C93B2" letter-spacing="1.3">COMMITS / 52W</text>
              <text x="18" y="42" font-size="17" font-weight="700" fill="#FFFFFF" class="sans">${telemetry.commitsYear.toLocaleString("en-US")}</text>
    
              <line x1="142" y1="10" x2="142" y2="44" stroke="#1B2C4A" />
              <text x="158" y="21" font-size="8.2" fill="#7C93B2" letter-spacing="1.3">ACTIVE STREAK</text>
              <text x="158" y="42" font-size="17" font-weight="700" fill="#38BDF8" class="sans">${telemetry.currentStreak} DAYS</text>
    
              <line x1="288" y1="10" x2="288" y2="44" stroke="#1B2C4A" />
              <text x="304" y="21" font-size="8.2" fill="#7C93B2" letter-spacing="1.3">PEAK / ACTIVE</text>
              <text x="304" y="42" font-size="15" font-weight="700" fill="#F59E0B" class="sans">${maxDay}/d · ${activeDays}d</text>
            </g>
    
            <!-- Ambient Glow Pool Beneath Floating Island -->
            <ellipse cx="504" cy="340" rx="390" ry="74" fill="url(#c52-under)" />
    
            <!-- Floating 3D Obsidian Island Pedestal -->
            <polygon points="${islandLeft}" fill="#0A1224" stroke="#1E3A5F" stroke-width="0.8" />
            <polygon points="${islandRight}" fill="#060A16" stroke="#1E3A5F" stroke-width="0.8" />
            <polygon points="${islandTop}" fill="url(#c52-island)" stroke="#38BDF8" stroke-opacity="0.35" stroke-width="0.9" />
            <line x1="${pL.x.toFixed(1)}" y1="${pL.y.toFixed(1)}" x2="${pF.x.toFixed(1)}" y2="${pF.y.toFixed(1)}" stroke="#38BDF8" stroke-width="1.8" filter="url(#c52-glow)" />
            <line x1="${pF.x.toFixed(1)}" y1="${pF.y.toFixed(1)}" x2="${pR.x.toFixed(1)}" y2="${pR.y.toFixed(1)}" stroke="#C084FC" stroke-width="1.8" filter="url(#c52-glow)" />
    
            <!-- All 364 Skyscraper Towers (Back-to-Front Painter's Order) -->
            ${towers.join("")}
            ${beacons.join("")}
    
            <!-- Bottom Legend Bar -->
            <g transform="translate(32, 404)">
              <text x="0" y="6" font-size="8.6" fill="#64748B" letter-spacing="1.4">INTENSITY TIERS:</text>
              <rect x="118" y="-3" width="12" height="10" rx="2" fill="#121E36" stroke="#1E3A5F" />
              <rect x="135" y="-3" width="12" height="10" rx="2" fill="#38BDF8" />
              <rect x="152" y="-3" width="12" height="10" rx="2" fill="#7DD3FC" />
              <rect x="169" y="-3" width="12" height="10" rx="2" fill="#C084FC" />
              <rect x="186" y="-3" width="12" height="10" rx="2" fill="#F59E0B" />
              <text x="206" y="6" font-size="8.4" fill="#94A3B8">IDLE → PEAK</text>
    
              <text x="936" y="6" text-anchor="end" font-size="8.5" fill="#7DD3FC" letter-spacing="1.2">AUTO-COMPILED · ${mode.toUpperCase()} · 364 DAYS</text>
            </g>
    
            <rect width="1000" height="430" filter="url(#c52-grain)" pointer-events="none" />
          </g>
          <rect x="1" y="1" width="998" height="428" rx="18" fill="none" stroke="url(#c52-rim)" stroke-width="1.2" />
        `,
  });
}

// ============================================================================
// 5B — FULL-WIDTH 52-WEEK NEON SNAKE ARENA & LATEST COMMIT SIGNAL (1000 x 252)
// ============================================================================

export function renderSnakeArena(telemetry: TelemetrySnapshot): string {
  const days = telemetry.dailyContributions;
  const maxDay = Math.max(...days, 1);

  const cols = 52;
  const rows = 7;
  const cell = 13.4;
  const gap = 3.6;
  const stride = cell + gap;
  const gridW = cols * stride - gap;
  const startX = (1000 - gridW) / 2;
  const startY = 58;

  const cells: string[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const count = days[c * 7 + r] ?? 0;
      const ratio = count / maxDay;
      const cx = startX + c * stride;
      const cy = startY + r * stride;

      let fill = "#0B1222";
      if (count > 0) {
        fill =
          ratio >= 0.78
            ? "#F59E0B"
            : ratio >= 0.5
              ? "#C084FC"
              : ratio >= 0.25
                ? "#38BDF8"
                : "#1D4ED8";
      }

      cells.push(
        `<rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${cell}" height="${cell}" rx="3" fill="${fill}" opacity="${count > 0 ? "0.9" : "0.78"}" />`,
      );
    }
  }

  // Serpentine path sweeping across all 7 rows x 52 weeks
  const rowCenterY = (r: number) => (startY + r * stride + cell / 2).toFixed(1);
  const leftX = (startX + cell / 2).toFixed(1);
  const rightX = (startX + (cols - 1) * stride + cell / 2).toFixed(1);

  const snakePath = [
    `M ${leftX} ${rowCenterY(0)}`,
    `L ${rightX} ${rowCenterY(0)}`,
    `L ${rightX} ${rowCenterY(1)}`,
    `L ${leftX} ${rowCenterY(1)}`,
    `L ${leftX} ${rowCenterY(2)}`,
    `L ${rightX} ${rowCenterY(2)}`,
    `L ${rightX} ${rowCenterY(3)}`,
    `L ${leftX} ${rowCenterY(3)}`,
    `L ${leftX} ${rowCenterY(4)}`,
    `L ${rightX} ${rowCenterY(4)}`,
    `L ${rightX} ${rowCenterY(5)}`,
    `L ${leftX} ${rowCenterY(5)}`,
    `L ${leftX} ${rowCenterY(6)}`,
    `L ${rightX} ${rowCenterY(6)}`,
    `L ${rightX} ${rowCenterY(0)}`,
    `L ${leftX} ${rowCenterY(0)}`,
  ].join(" ");

  const segColors = [
    "#FFFFFF",
    "#E0F2FE",
    "#7DD3FC",
    "#38BDF8",
    "#60A5FA",
    "#818CF8",
    "#A855F7",
    "#C084FC",
    "#7E22CE",
  ];

  const snakeSegments = segColors
    .map((color, idx) => {
      const r = idx === 0 ? 6.8 : Math.max(3.1, 6.2 - idx * 0.4);
      const begin = `${(-idx * 0.11).toFixed(2)}s`;
      return `<circle r="${r.toFixed(1)}" fill="${color}" filter="${idx < 4 ? "url(#snk-glow)" : "none"}">
            <animateMotion dur="22s" begin="${begin}" repeatCount="indefinite" path="${snakePath}" />
          </circle>`;
    })
    .join("");

  return wrapSvg({
    width: 1000,
    height: 252,
    title: "52-Week Neon Contribution Snake Arena and Latest Commit Signal",
    defs: `
          ${glowFilter("snk-glow", 3.4)}
          ${scanlinePattern("snk-scan", 0.12)}
          ${studioGrainFilter("snk-grain", 0.03)}
          <linearGradient id="snk-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#050814" />
            <stop offset="100%" stop-color="#040711" />
          </linearGradient>
          <linearGradient id="snk-rim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.55" />
            <stop offset="55%" stop-color="#A855F7" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#10B981" stop-opacity="0.45" />
          </linearGradient>
        `,
    styles: `
          @keyframes snkPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
          .snk-pulse { animation: snkPulse 1.8s ease-in-out infinite; }
        `,
    body: `
          <clipPath id="snk-clip"><rect x="1" y="1" width="998" height="250" rx="18" /></clipPath>
          <g clip-path="url(#snk-clip)">
            <rect width="1000" height="252" fill="url(#snk-bg)" />
    
            <!-- Top Strip -->
            <circle cx="34" cy="30" r="3.8" fill="#38BDF8" filter="url(#snk-glow)" />
            <text x="48" y="33.5" font-size="9.5" font-weight="700" fill="#E2F4FF" letter-spacing="1.8">NEON CONTRIBUTION SNAKE // 52×7 MATRIX</text>
            <text x="966" y="33.5" text-anchor="end" font-size="9" fill="#94A3B8" letter-spacing="1.2">PURE SMIL &lt;ANIMATEMOTION&gt;</text>
    
            <!-- Full-Width Commit Grid + Luminous Plasma Snake -->
            ${cells.join("")}
            ${snakeSegments}
    
            <!-- Live Latest Commit Radio Beacon Strip -->
            <rect x="28" y="192" width="944" height="42" rx="10" fill="#091124" stroke="#1E3A5F" />
            <circle cx="48" cy="213" r="4" fill="#10B981" filter="url(#snk-glow)" class="snk-pulse" />
            <text x="64" y="210" font-size="8.6" font-weight="700" fill="#38BDF8" letter-spacing="1.5">LAST SIGNAL // ${esc(telemetry.latestCommit.repo.toUpperCase())}</text>
            <text x="64" y="225" font-size="10.4" fill="#E2E8F0">${esc(telemetry.latestCommit.message.slice(0, 82))}${telemetry.latestCommit.message.length > 82 ? "..." : ""}</text>
    
            <rect x="856" y="201" width="102" height="24" rx="12" fill="#060D1D" stroke="#10B981" stroke-opacity="0.55" />
            <text x="907" y="216.5" text-anchor="middle" font-size="8.8" font-weight="700" fill="#6EE7B7" letter-spacing="1">${esc(telemetry.latestCommit.when.toUpperCase())}</text>
    
            <rect x="28" y="52" width="944" height="128" fill="url(#snk-scan)" pointer-events="none" />
            <rect width="1000" height="252" filter="url(#snk-grain)" pointer-events="none" />
          </g>
          <rect x="1" y="1" width="998" height="250" rx="18" fill="none" stroke="url(#snk-rim)" stroke-width="1.2" />
        `,
  });
}

// ============================================================================
// 5C — ANIMATED SAVE-POINT / WARP-GATE CONTACT PORTAL (1000 x 192)
// ============================================================================

export function renderContactPortal(config: ProfileConfig): string {
  const questRows = config.quests
    .slice(0, 3)
    .map((q, idx) => {
      const y = 122 + idx * 19;
      return `<g>
            <rect x="184" y="${y - 8}" width="8" height="8" rx="2" fill="#071022" stroke="${idx === 0 ? "#38BDF8" : idx === 1 ? "#C084FC" : "#F59E0B"}" stroke-width="1.1" />
            <text x="200" y="${y}" font-size="9.5" fill="#CBD5E1">${esc(q)}</text>
          </g>`;
    })
    .join("");

  return wrapSvg({
    width: 1000,
    height: 192,
    title: `${config.identity.name} — Save-Point Contact Portal`,
    defs: `
          ${glowFilter("cp-glow", 3.5)}
          ${studioBloomFilter("cp-bloom", 2.6, 9)}
          ${dropShadowFilter("cp-shadow", 8, 12, 0.5)}
          ${studioGrainFilter("cp-grain", 0.036)}
    
          <linearGradient id="cp-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#060A18" />
            <stop offset="55%" stop-color="#0A1128" />
            <stop offset="100%" stop-color="#050712" />
          </linearGradient>
    
          <radialGradient id="cp-aura" cx="10%" cy="50%" r="36%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.34" />
            <stop offset="55%" stop-color="#A855F7" stop-opacity="0.16" />
            <stop offset="100%" stop-color="#050712" stop-opacity="0" />
          </radialGradient>
    
          <radialGradient id="cp-aura-r" cx="90%" cy="50%" r="30%">
            <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.18" />
            <stop offset="100%" stop-color="#050712" stop-opacity="0" />
          </radialGradient>
    
          <linearGradient id="cp-rim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.65" />
            <stop offset="50%" stop-color="#C084FC" stop-opacity="0.4" />
            <stop offset="100%" stop-color="#F59E0B" stop-opacity="0.58" />
          </linearGradient>
    
          <linearGradient id="cp-title" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#FFFFFF" />
            <stop offset="55%" stop-color="#7DD3FC" />
            <stop offset="100%" stop-color="#C084FC" />
          </linearGradient>
    
          <linearGradient id="cp-cta" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#15284D" />
            <stop offset="100%" stop-color="#1E1442" />
          </linearGradient>
        `,
    styles: `
          @keyframes cpSpinCw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          @keyframes cpSpinCcw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
          .cp-cw { transform-origin: 96px 96px; animation: cpSpinCw 20s linear infinite; }
          .cp-ccw { transform-origin: 96px 96px; animation: cpSpinCcw 13s linear infinite; }
        `,
    body: `
          <clipPath id="cp-clip"><rect x="1" y="1" width="998" height="190" rx="18" /></clipPath>
          <g clip-path="url(#cp-clip)">
            <rect width="1000" height="192" fill="url(#cp-bg)" />
            <rect width="1000" height="192" fill="url(#cp-aura)" />
            <rect width="1000" height="192" fill="url(#cp-aura-r)" />
    
            <!-- LEFT: Animated Save-Point Warp Gate Portal -->
            <circle cx="96" cy="96" r="56" fill="none" stroke="#1E3A5F" stroke-width="1" stroke-dasharray="5 6" class="cp-cw" />
            <circle cx="96" cy="96" r="44" fill="none" stroke="#38BDF8" stroke-opacity="0.72" stroke-width="1.6" stroke-dasharray="40 16 12 16" class="cp-ccw" />
            <circle cx="96" cy="96" r="32" fill="none" stroke="#C084FC" stroke-opacity="0.65" stroke-width="1.3" stroke-dasharray="22 14" class="cp-cw" />
            <circle cx="96" cy="96" r="18" fill="#0A1936" stroke="#7DD3FC" stroke-width="1.2" />
            <circle cx="96" cy="96" r="7.5" fill="#E0F2FE" filter="url(#cp-bloom)">
              <animate attributeName="r" values="6.5;9.5;6.5" dur="2.4s" repeatCount="indefinite" />
            </circle>
    
            <!-- CENTER: Headline + Active Daily Quests -->
            <text x="184" y="42" font-size="9.5" font-weight="700" fill="#38BDF8" letter-spacing="2">06 // SAVE POINT · TRANSMISSION OPEN</text>
            <text x="184" y="76" font-size="26" font-weight="700" fill="url(#cp-title)" class="sans">Let&apos;s engineer something real.</text>
            <text x="184" y="98" font-size="11" fill="#94A3B8" class="sans">Open for full-stack roles, applied AI builds, open-source collabs &amp; select freelance sprints.</text>
    
            ${questRows}
    
            <!-- RIGHT: Sculpted Glass Uplink CTA -->
            <g filter="url(#cp-shadow)">
              <rect x="752" y="48" width="216" height="96" rx="13" fill="url(#cp-cta)" stroke="url(#cp-rim)" stroke-width="1.2" />
              <line x1="768" y1="49" x2="952" y2="49" stroke="#FFFFFF" stroke-opacity="0.28" />
            </g>
            <circle cx="776" cy="74" r="4" fill="#10B981" filter="url(#cp-glow)" />
            <text x="790" y="77.5" font-size="9" font-weight="700" fill="#A7F3D0" letter-spacing="1.4">UPLINK READY</text>
            <text x="772" y="106" font-size="14" font-weight="700" fill="#FFFFFF" class="sans">Initiate Contact ↗</text>
            <text x="772" y="126" font-size="9" fill="#94A3B8">${esc(config.identity.location)}</text>
    
            <rect width="1000" height="192" filter="url(#cp-grain)" pointer-events="none" />
          </g>
          <rect x="1" y="1" width="998" height="190" rx="18" fill="none" stroke="url(#cp-rim)" stroke-width="1.2" />
        `,
  });
}

// ============================================================================
// 5D — BESPOKE GLASSMORPHIC VECTOR LINK BUTTONS (238 x 68, ZERO SHIELDS.IO)
// ============================================================================

export type LinkButtonKind = "linkedin" | "email" | "instagram" | "repos";

interface LinkButtonSpec {
  label: string;
  sublabel: string;
  accent: string;
  icon: string;
}

const LINK_SPECS: Record<LinkButtonKind, LinkButtonSpec> = {
  linkedin: {
    label: "LINKEDIN",
    sublabel: "/in/sarit-bose",
    accent: "#38BDF8",
    icon: `
          <rect x="3" y="3" width="18" height="18" rx="3.5" fill="#38BDF8" fill-opacity="0.18" stroke="#38BDF8" stroke-width="1.4" />
          <circle cx="8" cy="8.2" r="1.3" fill="#E0F2FE" />
          <line x1="8" y1="11.2" x2="8" y2="16.8" stroke="#E0F2FE" stroke-width="1.8" stroke-linecap="round" />
          <path d="M 11.8 16.8 V 11.2 M 11.8 13.2 C 11.8 11.5 16.2 11.2 16.2 13.5 V 16.8" fill="none" stroke="#E0F2FE" stroke-width="1.8" stroke-linecap="round" />
        `,
  },
  email: {
    label: "EMAIL",
    sublabel: "hello@saritbose.dev",
    accent: "#F59E0B",
    icon: `
          <rect x="2.8" y="5" width="18.4" height="14" rx="3" fill="#F59E0B" fill-opacity="0.18" stroke="#F59E0B" stroke-width="1.4" />
          <polyline points="3.8,6.4 12,13.2 20.2,6.4" fill="none" stroke="#FDE68A" stroke-width="1.5" stroke-linejoin="round" />
        `,
  },
  instagram: {
    label: "INSTAGRAM",
    sublabel: "@saritbosee",
    accent: "#C084FC",
    icon: `
          <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" fill="#C084FC" fill-opacity="0.18" stroke="#C084FC" stroke-width="1.4" />
          <circle cx="12" cy="12" r="4.1" fill="none" stroke="#F3E8FF" stroke-width="1.5" />
          <circle cx="17" cy="7.2" r="1.15" fill="#F3E8FF" />
        `,
  },
  repos: {
    label: "ALL REPOS",
    sublabel: "github.com/saritbose",
    accent: "#10B981",
    icon: `
          <circle cx="7.5" cy="6.2" r="2.1" fill="#10B981" />
          <circle cx="7.5" cy="17.8" r="2.1" fill="#10B981" />
          <circle cx="16.8" cy="10.2" r="2.1" fill="#6EE7B7" />
          <path d="M 7.5 8.3 V 15.7 M 7.5 14 C 7.5 11.5 16.8 12.6 16.8 12.3" fill="none" stroke="#34D399" stroke-width="1.7" stroke-linecap="round" />
        `,
  },
};

export function renderGlassLinkButton(kind: LinkButtonKind): string {
  const spec = LINK_SPECS[kind];
  return wrapSvg({
    width: 238,
    height: 68,
    title: `${spec.label} — ${spec.sublabel}`,
    defs: `
          ${glowFilter(`lk-${kind}-glow`, 2.6)}
          <linearGradient id="lk-${kind}-bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#121D38" />
            <stop offset="100%" stop-color="#070C1A" />
          </linearGradient>
          <linearGradient id="lk-${kind}-rim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${spec.accent}" stop-opacity="0.72" />
            <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.18" />
            <stop offset="100%" stop-color="${spec.accent}" stop-opacity="0.32" />
          </linearGradient>
        `,
    body: `
          <rect x="1.5" y="1.5" width="235" height="65" rx="12" fill="url(#lk-${kind}-bg)" stroke="url(#lk-${kind}-rim)" stroke-width="1.2" />
          <line x1="16" y1="2.5" x2="222" y2="2.5" stroke="${spec.accent}" stroke-opacity="0.65" stroke-width="1.4" />
    
          <rect x="14" y="14" width="40" height="40" rx="9" fill="#050A17" stroke="${spec.accent}" stroke-opacity="0.55" stroke-width="1" />
          <g transform="translate(22, 22)">${spec.icon}</g>
    
          <text x="66" y="32" font-size="11.5" font-weight="700" fill="#F8FAFC" letter-spacing="1.4">${esc(spec.label)}</text>
          <text x="66" y="48" font-size="9.2" fill="#94A3B8">${esc(spec.sublabel)}</text>
          <text x="222" y="38" text-anchor="end" font-size="12" font-weight="700" fill="${spec.accent}">↗</text>
        `,
  });
}
