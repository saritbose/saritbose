import { bakeArchitectAsciiSvg } from "../engine/ascii-portrait";
import {
  iso,
  isoBox,
  isoFlatRing,
  isoQuad,
  type IsoOrigin,
} from "../engine/iso-engine";
import {
  bakeWireframeSvg,
  createCubeMesh,
  createIcosahedronMesh,
} from "../engine/math-3d";
import {
  dropShadowFilter,
  esc,
  glowFilter,
  scanlinePattern,
  studioBloomFilter,
  studioGrainFilter,
  wrapSvg,
} from "../engine/svg-primitives";
import { getTechIcon } from "../engine/tech-icons";
import { renderCollectibleCartridge } from "../engine/cartridge-art";
import {
  renderContactPortal,
  renderContribCity52W,
  renderGlassLinkButton,
  renderSnakeArena,
  type LinkButtonKind,
} from "../engine/finale-art";
import { renderKineticVectorWord } from "../engine/vector-font";
import type {
  ProfileConfig,
  RenderMode,
  TelemetrySnapshot,
  ThemeCompiler,
} from "../engine/types";

// ============================================================================
// STEP 1 — CINEMA WIDESCREEN HERO (1000x440)
// ============================================================================

function renderPerspectiveFloor(): string {
  const vx = 720;
  const vy = 212;
  const rays: string[] = [];

  for (let i = -8; i <= 8; i++) {
    const endX = vx + i * 112;
    rays.push(
      `<line x1="${vx}" y1="${vy}" x2="${endX}" y2="440" stroke="#38BDF8" stroke-opacity="0.24" stroke-width="0.85" />`,
    );
  }

  const depths = [292, 302, 315, 332, 353, 380, 414];
  const horizontals = depths
    .map(
      (y, idx) =>
        `<line x1="0" y1="${y}" x2="1000" y2="${y}" stroke="#38BDF8" stroke-opacity="${(0.08 + idx * 0.032).toFixed(3)}" stroke-width="0.85" />`,
    )
    .join("");

  return `
    <clipPath id="floor-clip"><rect x="0" y="288" width="1000" height="152" /></clipPath>
    <g clip-path="url(#floor-clip)" mask="url(#floor-fade-mask)">
      ${rays.join("")}
      ${horizontals}
    </g>
    <line x1="0" y1="288" x2="1000" y2="288" stroke="url(#horizon-grad)" stroke-width="1" />
  `;
}

function renderFloatingMotes(): string {
  const seeds = [
    { x: 520, y: 240, r: 1.6, c: "#38BDF8", dur: 5.2, d: 0 },
    { x: 565, y: 170, r: 1.3, c: "#A855F7", dur: 6.4, d: -1.2 },
    { x: 612, y: 112, r: 2.0, c: "#7DD3FC", dur: 4.8, d: -2.4 },
    { x: 642, y: 224, r: 1.5, c: "#38BDF8", dur: 5.8, d: -0.7 },
    { x: 704, y: 74, r: 1.8, c: "#F59E0B", dur: 6.0, d: -3.1 },
    { x: 746, y: 168, r: 1.4, c: "#C084FC", dur: 5.5, d: -1.9 },
    { x: 812, y: 92, r: 1.7, c: "#38BDF8", dur: 7.0, d: -4.0 },
    { x: 886, y: 132, r: 1.3, c: "#F59E0B", dur: 5.9, d: -2.8 },
    { x: 938, y: 196, r: 1.5, c: "#7DD3FC", dur: 6.6, d: -1.5 },
    { x: 468, y: 96, r: 1.2, c: "#A855F7", dur: 6.8, d: -3.6 },
    { x: 390, y: 62, r: 1.4, c: "#38BDF8", dur: 7.2, d: -0.9 },
    { x: 94, y: 254, r: 1.2, c: "#38BDF8", dur: 6.1, d: -2.1 },
  ];

  return seeds
    .map(
      (
        m,
      ) => `<circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="${m.c}" opacity="0.75">
        <animate attributeName="cy" values="${m.y};${m.y - 26};${m.y}" dur="${m.dur}s" begin="${m.d}s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.15;0.88;0.15" dur="${m.dur}s" begin="${m.d}s" repeatCount="indefinite" />
      </circle>`,
    )
    .join("");
}

function renderCyberStudioDiorama(origin: IsoOrigin): {
  styles: string;
  markup: string;
} {
  const emitterCenter = iso(origin, -74, 12, 65);
  const holoCx = Math.round(emitterCenter.x);
  const holoCy = Math.round(emitterCenter.y - 84);

  const outerPoly = bakeWireframeSvg({
    mesh: createIcosahedronMesh(),
    cx: holoCx,
    cy: holoCy,
    scale: 44,
    frames: 36,
    durationSec: 9.0,
    stroke: "#38BDF8",
    accentStroke: "#E0F2FE",
    nodeColor: "#FFFFFF",
    classPrefix: "ov-holo-ico",
  });

  const innerCube = bakeWireframeSvg({
    mesh: createCubeMesh(),
    cx: holoCx,
    cy: holoCy,
    scale: 18,
    frames: 24,
    durationSec: 5.2,
    stroke: "#F59E0B",
    accentStroke: "#C084FC",
    nodeColor: "#FDE68A",
    classPrefix: "ov-holo-cube",
  });

  const codeRows = [
    { u0: -16, u1: 18, z: 138, color: "#A855F7", dur: "2.6s" },
    { u0: -10, u1: 42, z: 131, color: "#38BDF8", dur: "3.1s" },
    { u0: -10, u1: 28, z: 124, color: "#E2E8F0", dur: "2.9s" },
    { u0: -4, u1: 52, z: 117, color: "#10B981", dur: "3.4s" },
    { u0: -10, u1: 36, z: 110, color: "#38BDF8", dur: "2.5s" },
    { u0: -16, u1: 46, z: 103, color: "#F59E0B", dur: "3.8s" },
  ];

  const primaryScreenCode = codeRows
    .map((row, idx) => {
      const a = iso(origin, row.u0, -40.5, row.z);
      const b = iso(origin, row.u1, -40.5, row.z);
      const mid = iso(origin, row.u0 + (row.u1 - row.u0) * 0.58, -40.5, row.z);
      return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${row.color}" stroke-width="2.6" stroke-linecap="round" opacity="0.92">
        <animate attributeName="x2" values="${mid.x.toFixed(1)};${b.x.toFixed(1)};${mid.x.toFixed(1)}" dur="${row.dur}" begin="${(-idx * 0.4).toFixed(1)}s" repeatCount="indefinite" />
        <animate attributeName="y2" values="${mid.y.toFixed(1)};${b.y.toFixed(1)};${mid.y.toFixed(1)}" dur="${row.dur}" begin="${(-idx * 0.4).toFixed(1)}s" repeatCount="indefinite" />
      </line>`;
    })
    .join("");

  const sideBars = [142, 134, 126, 118, 110, 102, 94]
    .map((z, idx) => {
      const vEnd = idx % 2 === 0 ? 16 : 6;
      const a = iso(origin, 69.2, -14, z);
      const b = iso(origin, 69.2, vEnd, z);
      const col = idx === 0 ? "#10B981" : idx % 3 === 0 ? "#A855F7" : "#38BDF8";
      return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${col}" stroke-width="2.2" stroke-linecap="round" opacity="0.88">
        <animate attributeName="opacity" values="0.35;0.95;0.35" dur="${(2.2 + idx * 0.3).toFixed(1)}s" repeatCount="indefinite" />
      </line>`;
    })
    .join("");

  const keyRows = [0, 5.5, 11]
    .map((dv, rIdx) => {
      const a = iso(origin, -16, -0.5 + dv, 69.6);
      const b = iso(origin, 28, -0.5 + dv, 69.6);
      const col = rIdx === 0 ? "#38BDF8" : rIdx === 1 ? "#A855F7" : "#F59E0B";
      return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${col}" stroke-width="2" stroke-dasharray="4 3" opacity="0.88" />`;
    })
    .join("");

  const serverLeds = [80, 70, 60, 50, 40]
    .map((z, idx) => {
      const a = iso(origin, 94, -17.5, z);
      const b = iso(origin, 110, -17.5, z);
      const col = idx === 0 ? "#38BDF8" : idx === 2 ? "#F59E0B" : "#A855F7";
      return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${col}" stroke-width="2.2" stroke-linecap="round">
        <animate attributeName="opacity" values="0.25;1;0.25" dur="${(1.7 + idx * 0.35).toFixed(2)}s" repeatCount="indefinite" />
      </line>`;
    })
    .join("");

  const platRimLeft = `${iso(origin, -120, 80, 12).x.toFixed(1)},${iso(origin, -120, 80, 12).y.toFixed(1)} ${iso(origin, 120, 80, 12).x.toFixed(1)},${iso(origin, 120, 80, 12).y.toFixed(1)}`;
  const platRimRight = `${iso(origin, 120, -80, 12).x.toFixed(1)},${iso(origin, 120, -80, 12).y.toFixed(1)} ${iso(origin, 120, 80, 12).x.toFixed(1)},${iso(origin, 120, 80, 12).y.toFixed(1)}`;
  const deskLed = `${iso(origin, -96, 36, 59).x.toFixed(1)},${iso(origin, -96, 36, 59).y.toFixed(1)} ${iso(origin, 84, 36, 59).x.toFixed(1)},${iso(origin, 84, 36, 59).y.toFixed(1)}`;

  const conePts = [
    `${(emitterCenter.x - 24).toFixed(1)},${emitterCenter.y.toFixed(1)}`,
    `${(emitterCenter.x + 24).toFixed(1)},${emitterCenter.y.toFixed(1)}`,
    `${(holoCx + 58).toFixed(1)},${(holoCy - 44).toFixed(1)}`,
    `${(holoCx - 58).toFixed(1)},${(holoCy - 44).toFixed(1)}`,
  ].join(" ");

  const hudAnchor = iso(origin, 64, -44, 176);

  const markup = `
    <ellipse cx="${origin.ox}" cy="${origin.oy + 22}" rx="188" ry="82" fill="url(#desk-floor-glow)" />

    ${isoBox(origin, {
      u0: -120,
      u1: 120,
      v0: -80,
      v1: 80,
      z0: 0,
      z1: 12,
      topFill: "url(#plat-top)",
      leftFill: "#0B1224",
      rightFill: "#070C18",
      stroke: "#38BDF8",
      strokeWidth: 0.9,
      strokeOpacity: 0.42,
    })}
    <polyline points="${platRimLeft}" fill="none" stroke="#38BDF8" stroke-width="1.8" filter="url(#ov-glow)" />
    <polyline points="${platRimRight}" fill="none" stroke="#A855F7" stroke-width="1.8" filter="url(#ov-glow)" />

    ${isoQuad(
      origin,
      [
        [-106, -66, 12.2],
        [106, -66, 12.2],
        [106, 66, 12.2],
        [-106, 66, 12.2],
      ],
      'fill="none" stroke="#38BDF8" stroke-opacity="0.18" stroke-width="0.8" stroke-dasharray="4 4"',
    )}

    ${isoQuad(
      origin,
      [
        [-94, -52, 12.4],
        [82, -52, 12.4],
        [82, 38, 12.4],
        [-94, 38, 12.4],
      ],
      'fill="#02040A" fill-opacity="0.72"',
    )}

    ${isoBox(origin, {
      u0: 88,
      u1: 115,
      v0: -64,
      v1: -18,
      z0: 12,
      z1: 96,
      topFill: "#1B253E",
      leftFill: "#0D1528",
      rightFill: "#0A1020",
      stroke: "#38BDF8",
      strokeWidth: 0.85,
      strokeOpacity: 0.45,
    })}
    ${isoQuad(
      origin,
      [
        [91, -17.8, 22],
        [112, -17.8, 22],
        [112, -17.8, 88],
        [91, -17.8, 88],
      ],
      'fill="#060B18" stroke="#A855F7" stroke-opacity="0.55" stroke-width="0.9"',
    )}
    ${serverLeds}

    ${isoBox(origin, {
      u0: -92,
      u1: -82,
      v0: -52,
      v1: 30,
      z0: 12,
      z1: 56,
      topFill: "#1A2338",
      leftFill: "#111829",
      rightFill: "#0B101D",
      stroke: "#334155",
      strokeWidth: 0.6,
    })}
    ${isoBox(origin, {
      u0: 70,
      u1: 80,
      v0: -52,
      v1: 30,
      z0: 12,
      z1: 56,
      topFill: "#1A2338",
      leftFill: "#111829",
      rightFill: "#0B101D",
      stroke: "#334155",
      strokeWidth: 0.6,
    })}

    ${isoBox(origin, {
      u0: -96,
      u1: 84,
      v0: -56,
      v1: 36,
      z0: 56,
      z1: 65,
      topFill: "url(#desk-top-grad)",
      leftFill: "#161F33",
      rightFill: "#0E1525",
      stroke: "#475569",
      strokeWidth: 0.8,
      strokeOpacity: 0.6,
    })}
    <polyline points="${deskLed}" fill="none" stroke="url(#desk-led-grad)" stroke-width="2.2" filter="url(#ov-glow)" />

    ${isoQuad(
      origin,
      [
        [-32, -18, 65.4],
        [52, -18, 65.4],
        [52, 24, 65.4],
        [-32, 24, 65.4],
      ],
      'fill="#0B1120" stroke="#38BDF8" stroke-opacity="0.32" stroke-width="0.9"',
    )}

    ${isoQuad(
      origin,
      [
        [-28, -40, 65.5],
        [68, -40, 65.5],
        [58, 12, 65.5],
        [-22, 12, 65.5],
      ],
      'fill="url(#screen-spill)" opacity="0.45"',
    )}

    ${isoBox(origin, {
      u0: 16,
      u1: 28,
      v0: -49,
      v1: -41,
      z0: 65,
      z1: 92,
      topFill: "#1E293B",
      leftFill: "#111827",
      rightFill: "#0A0F1C",
    })}
    ${isoBox(origin, {
      u0: -26,
      u1: 68,
      v0: -48,
      v1: -41,
      z0: 88,
      z1: 148,
      topFill: "#1E293B",
      leftFill: "#0F172A",
      rightFill: "#090E1A",
      stroke: "#38BDF8",
      strokeWidth: 1,
      strokeOpacity: 0.6,
    })}
    ${isoQuad(
      origin,
      [
        [-22, -40.8, 92],
        [64, -40.8, 92],
        [64, -40.8, 144],
        [-22, -40.8, 144],
      ],
      'fill="url(#monitor-screen-bg)" stroke="#38BDF8" stroke-opacity="0.8" stroke-width="1"',
    )}
    ${primaryScreenCode}

    ${isoBox(origin, {
      u0: 70,
      u1: 77,
      v0: -24,
      v1: 24,
      z0: 82,
      z1: 156,
      topFill: "#1E293B",
      leftFill: "#0F172A",
      rightFill: "#090E1A",
      stroke: "#A855F7",
      strokeWidth: 0.95,
      strokeOpacity: 0.65,
    })}
    ${isoQuad(
      origin,
      [
        [69.7, -20, 86],
        [69.7, 20, 86],
        [69.7, 20, 152],
        [69.7, -20, 152],
      ],
      'fill="url(#side-screen-bg)" stroke="#A855F7" stroke-opacity="0.75" stroke-width="0.9"',
    )}
    ${sideBars}

    ${isoBox(origin, {
      u0: -20,
      u1: 32,
      v0: -3,
      v1: 15,
      z0: 65.5,
      z1: 69.5,
      topFill: "#182135",
      leftFill: "#0D1322",
      rightFill: "#090D18",
      stroke: "#A855F7",
      strokeWidth: 0.75,
      strokeOpacity: 0.55,
    })}
    ${keyRows}
    ${isoBox(origin, {
      u0: 39,
      u1: 48,
      v0: 0,
      v1: 13,
      z0: 65.5,
      z1: 69,
      topFill: "#1E293B",
      leftFill: "#0F172A",
      rightFill: "#090E1A",
      stroke: "#38BDF8",
      strokeWidth: 0.7,
      strokeOpacity: 0.5,
    })}

    ${isoFlatRing(origin, -74, 12, 65.5, 24, 'fill="#071326" stroke="#38BDF8" stroke-width="1.5" filter="url(#ov-glow)"')}
    ${isoFlatRing(origin, -74, 12, 66, 15, 'fill="#0C2442" stroke="#A855F7" stroke-width="1.1"')}
    ${isoFlatRing(origin, -74, 12, 66.4, 7, 'fill="#38BDF8" opacity="0.9" filter="url(#ov-bloom)"')}

    <polygon points="${conePts}" fill="url(#holo-cone-grad)" />

    <ellipse cx="${holoCx}" cy="${emitterCenter.y - 12}" rx="28" ry="11" fill="none" stroke="#38BDF8" stroke-width="1" opacity="0.7">
      <animate attributeName="cy" values="${emitterCenter.y - 6};${holoCy - 36}" dur="3.2s" repeatCount="indefinite" />
      <animate attributeName="rx" values="18;50" dur="3.2s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.75;0" dur="3.2s" repeatCount="indefinite" />
    </ellipse>
    <ellipse cx="${holoCx}" cy="${emitterCenter.y - 12}" rx="28" ry="11" fill="none" stroke="#A855F7" stroke-width="1" opacity="0.7">
      <animate attributeName="cy" values="${emitterCenter.y - 6};${holoCy - 36}" dur="3.2s" begin="-1.6s" repeatCount="indefinite" />
      <animate attributeName="rx" values="18;50" dur="3.2s" begin="-1.6s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.75;0" dur="3.2s" begin="-1.6s" repeatCount="indefinite" />
    </ellipse>

    <g filter="url(#ov-glow)">
      ${outerPoly.markup}
      ${innerCube.markup}
    </g>

    <polyline points="${holoCx + 36},${holoCy - 34} ${holoCx + 58},${holoCy - 52} ${holoCx + 114},${holoCy - 52}" fill="none" stroke="#38BDF8" stroke-opacity="0.65" stroke-width="0.9" />
    <circle cx="${holoCx + 36}" cy="${holoCy - 34}" r="2.2" fill="#38BDF8" />
    <text x="${holoCx + 60}" y="${holoCy - 57}" font-size="8.5" fill="#7DD3FC" letter-spacing="1.4">HOLO.CORE // 3D</text>

    <g class="ov-float">
      <rect x="${(hudAnchor.x - 16).toFixed(1)}" y="${(hudAnchor.y - 18).toFixed(1)}" width="128" height="32" rx="7" fill="#0A1328" fill-opacity="0.86" stroke="#38BDF8" stroke-opacity="0.5" stroke-width="1" filter="url(#ov-shadow)" />
      <circle cx="${(hudAnchor.x - 3).toFixed(1)}" cy="${(hudAnchor.y - 2).toFixed(1)}" r="3.2" fill="#10B981" filter="url(#ov-glow)" />
      <text x="${(hudAnchor.x + 8).toFixed(1)}" y="${(hudAnchor.y + 1).toFixed(1)}" font-size="9" font-weight="700" fill="#E2F4FF" letter-spacing="1">BUILD: PASSING</text>
    </g>
  `;

  return {
    styles: `
      ${outerPoly.styles}
      ${innerCube.styles}
      @keyframes ovFloat {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-6px); }
      }
      .ov-float { animation: ovFloat 4.2s ease-in-out infinite; }
    `,
    markup,
  };
}

function renderHeroStudio(
  config: ProfileConfig,
  telemetry: TelemetrySnapshot,
  mode: RenderMode,
): string {
  const wordSarit = renderKineticVectorWord({
    word: "SARIT",
    x: 46,
    y: 86,
    scale: 1.06,
    letterGap: 13,
    stroke: "url(#title-silver)",
    glowColor: "#38BDF8",
    laserColor: "#FFFFFF",
    strokeWidth: 7.2,
    classPrefix: "ov-sarit",
    delayOffsetSec: 0,
  });

  const wordBose = renderKineticVectorWord({
    word: "BOSE",
    x: 46,
    y: 162,
    scale: 1.06,
    letterGap: 13,
    stroke: "url(#title-cyber)",
    glowColor: "#A855F7",
    laserColor: "#E0F2FE",
    strokeWidth: 7.2,
    classPrefix: "ov-bose",
    delayOffsetSec: 0.7,
  });

  const diorama = renderCyberStudioDiorama({ ox: 752, oy: 294 });

  const acts = telemetry.weeklyActivity;
  const maxAct = Math.max(...acts, 10);
  const sparkPts = acts
    .map((v, idx) => {
      const sx = 62 + idx * 9.5;
      const sy = 374 - (v / maxAct) * 14;
      return `${sx.toFixed(1)},${sy.toFixed(1)}`;
    })
    .join(" ");

  const filledSegs = Math.max(1, Math.round((telemetry.xpPercent / 100) * 10));
  const xpSegs = Array.from({ length: 10 }, (_, idx) => {
    const sx = 352 + idx * 11;
    const active = idx < filledSegs;
    const color = idx < 5 ? "#38BDF8" : idx < 8 ? "#A855F7" : "#F59E0B";
    return `<rect x="${sx}" y="365" width="8" height="7" rx="1.5" fill="${active ? color : "#17223B"}" opacity="${active ? "0.95" : "0.6"}" />`;
  }).join("");

  const modeBadgeColor = mode === "endgame" ? "#F59E0B" : "#38BDF8";
  const modeLabel = mode === "endgame" ? "ENDGAME 99" : "LIVE MODE";

  return wrapSvg({
    width: 1000,
    height: 440,
    title: `${config.identity.name} — Overdrive Living Cyber-Studio Hero`,
    defs: `
      ${glowFilter("ov-glow", 3.2)}
      ${studioBloomFilter("ov-bloom", 2.4, 8.5)}
      ${dropShadowFilter("ov-shadow", 10, 14, 0.55)}
      ${studioGrainFilter("ov-grain", 0.04)}

      <linearGradient id="stage-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#050814" />
        <stop offset="52%" stop-color="#080E20" />
        <stop offset="100%" stop-color="#04060E" />
      </linearGradient>

      <linearGradient id="frame-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.65" />
        <stop offset="35%" stop-color="#38BDF8" stop-opacity="0.22" />
        <stop offset="70%" stop-color="#A855F7" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#F59E0B" stop-opacity="0.45" />
      </linearGradient>

      <radialGradient id="bloom-cyan" cx="72%" cy="42%" r="44%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.24" />
        <stop offset="55%" stop-color="#1D4ED8" stop-opacity="0.09" />
        <stop offset="100%" stop-color="#050814" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="bloom-violet" cx="18%" cy="18%" r="42%">
        <stop offset="0%" stop-color="#A855F7" stop-opacity="0.22" />
        <stop offset="60%" stop-color="#6D28D9" stop-opacity="0.06" />
        <stop offset="100%" stop-color="#050814" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="bloom-amber" cx="88%" cy="84%" r="34%">
        <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#050814" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="desk-floor-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.34" />
        <stop offset="52%" stop-color="#A855F7" stop-opacity="0.16" />
        <stop offset="100%" stop-color="#050814" stop-opacity="0" />
      </radialGradient>

      <linearGradient id="horizon-grad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0" />
        <stop offset="45%" stop-color="#38BDF8" stop-opacity="0.35" />
        <stop offset="75%" stop-color="#A855F7" stop-opacity="0.45" />
        <stop offset="100%" stop-color="#F59E0B" stop-opacity="0" />
      </linearGradient>

      <radialGradient id="floor-mask-grad" cx="70%" cy="62%" r="52%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95" />
        <stop offset="65%" stop-color="#FFFFFF" stop-opacity="0.35" />
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
      </radialGradient>
      <mask id="floor-fade-mask">
        <rect x="0" y="288" width="1000" height="152" fill="url(#floor-mask-grad)" />
      </mask>

      <linearGradient id="title-silver" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="55%" stop-color="#E0F2FE" />
        <stop offset="100%" stop-color="#93C5FD" />
      </linearGradient>

      <linearGradient id="title-cyber" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38BDF8" />
        <stop offset="55%" stop-color="#818CF8" />
        <stop offset="100%" stop-color="#C084FC" />
      </linearGradient>

      <linearGradient id="glass-card" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#111C36" stop-opacity="0.82" />
        <stop offset="100%" stop-color="#080E1E" stop-opacity="0.92" />
      </linearGradient>

      <linearGradient id="glass-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34" />
        <stop offset="40%" stop-color="#38BDF8" stop-opacity="0.24" />
        <stop offset="100%" stop-color="#A855F7" stop-opacity="0.18" />
      </linearGradient>

      <linearGradient id="plat-top" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#172442" />
        <stop offset="100%" stop-color="#0B1224" />
      </linearGradient>

      <linearGradient id="desk-top-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#253252" />
        <stop offset="100%" stop-color="#131B2E" />
      </linearGradient>

      <linearGradient id="desk-led-grad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#38BDF8" />
        <stop offset="55%" stop-color="#A855F7" />
        <stop offset="100%" stop-color="#F59E0B" />
      </linearGradient>

      <linearGradient id="monitor-screen-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#091B36" />
        <stop offset="100%" stop-color="#040B18" />
      </linearGradient>

      <linearGradient id="side-screen-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#170E33" />
        <stop offset="100%" stop-color="#060918" />
      </linearGradient>

      <linearGradient id="screen-spill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.55" />
        <stop offset="100%" stop-color="#38BDF8" stop-opacity="0" />
      </linearGradient>

      <linearGradient id="holo-cone-grad" x1="0%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.46" />
        <stop offset="55%" stop-color="#818CF8" stop-opacity="0.16" />
        <stop offset="100%" stop-color="#A855F7" stop-opacity="0" />
      </linearGradient>
    `,
    styles: `
      ${wordSarit.styles}
      ${wordBose.styles}
      ${diorama.styles}
      @keyframes beaconPing {
        0% { r: 4; opacity: 0.9; }
        100% { r: 12; opacity: 0; }
      }
      .beacon-ring { animation: beaconPing 2.2s ease-out infinite; }
    `,
    body: `
      <clipPath id="stage-clip"><rect x="1" y="1" width="998" height="438" rx="18" /></clipPath>
      <g clip-path="url(#stage-clip)">
        <rect width="1000" height="440" fill="url(#stage-bg)" />
        <rect width="1000" height="440" fill="url(#bloom-cyan)" />
        <rect width="1000" height="440" fill="url(#bloom-violet)" />
        <rect width="1000" height="440" fill="url(#bloom-amber)" />

        ${renderPerspectiveFloor()}
        ${renderFloatingMotes()}
        ${diorama.markup}

        <g>
          <rect x="46" y="34" width="278" height="28" rx="14" fill="#0B1326" fill-opacity="0.88" stroke="url(#glass-rim)" stroke-width="1" />
          <circle cx="64" cy="48" r="4" fill="#10B981" filter="url(#ov-glow)" />
          <circle cx="64" cy="48" r="4" fill="none" stroke="#10B981" stroke-width="1.2" class="beacon-ring" />
          <text x="78" y="51.5" font-size="10" font-weight="700" fill="#E2F4FF" letter-spacing="1.6">OVERDRIVE STUDIO · IST</text>

          <rect x="334" y="34" width="114" height="28" rx="14" fill="#0B1326" fill-opacity="0.88" stroke="${modeBadgeColor}" stroke-opacity="0.6" stroke-width="1" />
          <text x="391" y="51.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="${modeBadgeColor}" letter-spacing="1.4">${modeLabel}</text>
        </g>

        ${wordSarit.markup}
        ${wordBose.markup}

        <g transform="translate(314, 166)">
          <rect x="0" y="2" width="3" height="52" rx="1.5" fill="url(#title-cyber)" filter="url(#ov-glow)" />
          <text x="14" y="16" font-size="10.5" font-weight="700" fill="#38BDF8" letter-spacing="1.8">FULL-STACK</text>
          <text x="14" y="34" font-size="10.5" font-weight="700" fill="#E2E8F0" letter-spacing="1.8">APPLIED AI</text>
          <text x="14" y="52" font-size="10.5" font-weight="700" fill="#C084FC" letter-spacing="1.8">SYSTEMS</text>
        </g>

        <text x="46" y="256" font-size="13" font-weight="600" fill="#F1F5F9" class="sans">${esc(config.identity.role)} · @${esc(config.identity.handle)}</text>
        <text x="46" y="276" font-size="11.2" fill="#94A3B8" class="sans">Building production web systems, applied AI engines &amp; tactile interfaces.</text>

        <g filter="url(#ov-shadow)">
          <rect x="46" y="298" width="430" height="108" rx="12" fill="url(#glass-card)" stroke="url(#glass-rim)" stroke-width="1.1" />
          <line x1="60" y1="299" x2="462" y2="299" stroke="#FFFFFF" stroke-opacity="0.26" stroke-width="1" />

          <text x="62" y="320" font-size="8.8" fill="#7C93B2" letter-spacing="1.5">COMMITS / 12M</text>
          <text x="62" y="346" font-size="22" font-weight="700" fill="#FFFFFF" class="sans">${telemetry.commitsYear.toLocaleString("en-US")}</text>
          <polyline points="${sparkPts}" fill="none" stroke="#38BDF8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />

          <line x1="196" y1="312" x2="196" y2="374" stroke="#1E2D4A" stroke-width="1" />

          <text x="212" y="320" font-size="8.8" fill="#7C93B2" letter-spacing="1.5">STREAK · STARS</text>
          <text x="212" y="346" font-size="22" font-weight="700" fill="#38BDF8" class="sans">${telemetry.currentStreak}d</text>
          <text x="266" y="345" font-size="13" font-weight="700" fill="#F59E0B" class="sans">★ ${telemetry.totalStars}</text>
          <text x="212" y="370" font-size="9" fill="#94A3B8">${telemetry.mergedPRs} MERGED OSS PRS</text>

          <line x1="338" y1="312" x2="338" y2="374" stroke="#1E2D4A" stroke-width="1" />

          <text x="352" y="320" font-size="8.8" fill="#7C93B2" letter-spacing="1.5">OPERATOR LVL</text>
          <text x="352" y="346" font-size="22" font-weight="700" fill="#C084FC" class="sans">L${String(telemetry.level).padStart(2, "0")}</text>
          <text x="404" y="345" font-size="11" font-weight="700" fill="#E2E8F0">${telemetry.xpPercent}%</text>
          ${xpSegs}

          <line x1="58" y1="382" x2="464" y2="382" stroke="#1E2D4A" stroke-width="1" />
          <text x="62" y="398" font-size="9.2" font-weight="700" fill="#F59E0B" letter-spacing="1.2">QUEST ›</text>
          <text x="116" y="398" font-size="9.6" fill="#CBD5E1">${esc(config.identity.currentQuest)}</text>
        </g>

        <rect width="1000" height="440" filter="url(#ov-grain)" pointer-events="none" />
      </g>

      <rect x="1" y="1" width="998" height="438" rx="18" fill="none" stroke="url(#frame-rim)" stroke-width="1.2" />
    `,
  });
}

// ============================================================================
// STEP 2A — EDITORIAL IDENTITY DOSSIER (1000x320)
// ============================================================================

function renderIdentityDossier(
  config: ProfileConfig,
  telemetry: TelemetrySnapshot,
  mode: RenderMode,
): string {
  const monogram = renderKineticVectorWord({
    word: "SB",
    x: 112,
    y: 102,
    scale: 0.88,
    letterGap: 14,
    stroke: "url(#id-mono-grad)",
    glowColor: "#38BDF8",
    laserColor: "#FFFFFF",
    strokeWidth: 7.4,
    classPrefix: "ov-sb",
  });

  const pillars = [
    {
      index: "01",
      title: "FULL-STACK",
      accent: "#38BDF8",
      line1: "TypeScript, React, Next.js,",
      line2: "Node & Postgres end-to-end.",
      icon: `<g stroke="#38BDF8" stroke-width="1.5" fill="none" stroke-linejoin="round">
        <polygon points="16,4 28,10 16,16 4,10" />
        <polyline points="4,15 16,21 28,15" opacity="0.72" />
        <polyline points="4,20 16,26 28,20" opacity="0.45" />
      </g>`,
    },
    {
      index: "02",
      title: "APPLIED AI",
      accent: "#C084FC",
      line1: "Streaming LLMs, hybrid RAG,",
      line2: "pgvector & latency evals.",
      icon: `<g stroke="#C084FC" stroke-width="1.4" fill="none">
        <circle cx="16" cy="15" r="4" fill="#C084FC" fill-opacity="0.28" />
        <circle cx="5" cy="7" r="2.3" />
        <circle cx="27" cy="7" r="2.3" />
        <circle cx="6" cy="24" r="2.3" />
        <circle cx="26" cy="24" r="2.3" />
        <line x1="7" y1="8.5" x2="12.5" y2="12.5" />
        <line x1="25" y1="8.5" x2="19.5" y2="12.5" />
        <line x1="8" y1="22.5" x2="12.8" y2="17.8" />
        <line x1="24" y1="22.5" x2="19.2" y2="17.8" />
      </g>`,
    },
    {
      index: "03",
      title: "INTERFACE CRAFT",
      accent: "#F59E0B",
      line1: "60fps motion, SVG shaders,",
      line2: "Web Audio & tactile UX.",
      icon: `<g stroke="#F59E0B" stroke-width="1.5" fill="none">
        <rect x="5" y="5" width="22" height="20" rx="4" />
        <path d="M 9 17 L 13 12 L 17 16 L 23 10" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="23" cy="10" r="1.6" fill="#F59E0B" />
      </g>`,
    },
  ];

  const pillarMarkup = pillars
    .map((p, idx) => {
      const x = 338 + idx * 213;
      return `<g filter="url(#id-shadow)">
        <rect x="${x}" y="176" width="198" height="114" rx="12" fill="url(#id-card)" stroke="url(#id-glass-rim)" stroke-width="1" />
        <line x1="${x + 14}" y1="177" x2="${x + 184}" y2="177" stroke="${p.accent}" stroke-opacity="0.65" stroke-width="1.6" />
        <g transform="translate(${x + 14}, 190)">${p.icon}</g>
        <text x="${x + 182}" y="205" text-anchor="end" font-size="9" font-weight="700" fill="${p.accent}" letter-spacing="1.4">${p.index}</text>
        <text x="${x + 16}" y="236" font-size="11.5" font-weight="700" fill="#F8FAFC" letter-spacing="1.3">${esc(p.title)}</text>
        <text x="${x + 16}" y="256" font-size="10.2" fill="#94A3B8" class="sans">${esc(p.line1)}</text>
        <text x="${x + 16}" y="272" font-size="10.2" fill="#94A3B8" class="sans">${esc(p.line2)}</text>
      </g>`;
    })
    .join("");

  return wrapSvg({
    width: 1000,
    height: 320,
    title: `${config.identity.name} — Editorial Identity Dossier`,
    defs: `
      ${glowFilter("id-glow", 3)}
      ${dropShadowFilter("id-shadow", 8, 12, 0.48)}
      ${studioGrainFilter("id-grain", 0.036)}

      <linearGradient id="id-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#060916" />
        <stop offset="100%" stop-color="#040711" />
      </linearGradient>

      <radialGradient id="id-bloom-l" cx="18%" cy="45%" r="36%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.2" />
        <stop offset="60%" stop-color="#A855F7" stop-opacity="0.08" />
        <stop offset="100%" stop-color="#050814" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="id-bloom-r" cx="84%" cy="22%" r="36%">
        <stop offset="0%" stop-color="#A855F7" stop-opacity="0.16" />
        <stop offset="100%" stop-color="#050814" stop-opacity="0" />
      </radialGradient>

      <linearGradient id="id-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.5" />
        <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.16" />
        <stop offset="100%" stop-color="#C084FC" stop-opacity="0.4" />
      </linearGradient>

      <linearGradient id="id-glass-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.26" />
        <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.14" />
      </linearGradient>

      <linearGradient id="id-card" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#111C36" stop-opacity="0.78" />
        <stop offset="100%" stop-color="#080E1E" stop-opacity="0.92" />
      </linearGradient>

      <linearGradient id="id-mono-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="55%" stop-color="#7DD3FC" />
        <stop offset="100%" stop-color="#C084FC" />
      </linearGradient>

      <linearGradient id="id-highlight" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#38BDF8" />
        <stop offset="55%" stop-color="#818CF8" />
        <stop offset="100%" stop-color="#C084FC" />
      </linearGradient>
    `,
    styles: `
      ${monogram.styles}
      @keyframes idSpinCw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes idSpinCcw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
      .id-cw { transform-origin: 162px 128px; animation: idSpinCw 24s linear infinite; }
      .id-ccw { transform-origin: 162px 128px; animation: idSpinCcw 16s linear infinite; }
    `,
    body: `
      <clipPath id="id-clip"><rect x="1" y="1" width="998" height="318" rx="18" /></clipPath>
      <g clip-path="url(#id-clip)">
        <rect width="1000" height="320" fill="url(#id-bg)" />
        <rect width="1000" height="320" fill="url(#id-bloom-l)" />
        <rect width="1000" height="320" fill="url(#id-bloom-r)" />

        <g filter="url(#id-shadow)">
          <rect x="28" y="28" width="276" height="264" rx="14" fill="url(#id-card)" stroke="url(#id-glass-rim)" stroke-width="1" />
          <line x1="46" y1="29" x2="286" y2="29" stroke="#FFFFFF" stroke-opacity="0.24" />
        </g>

        <text x="46" y="52" font-size="9" font-weight="700" fill="#7DD3FC" letter-spacing="1.6">OPERATOR // 01</text>
        <text x="286" y="52" text-anchor="end" font-size="8.8" fill="#64748B">LVL ${String(telemetry.level).padStart(2, "0")}</text>

        <circle cx="162" cy="128" r="68" fill="none" stroke="#1E3A5F" stroke-width="1" stroke-dasharray="5 6" class="id-cw" />
        <circle cx="162" cy="128" r="56" fill="none" stroke="#38BDF8" stroke-opacity="0.55" stroke-width="1.3" stroke-dasharray="42 18 10 18" class="id-ccw" />
        <circle cx="162" cy="128" r="46" fill="#070E20" stroke="#A855F7" stroke-opacity="0.4" stroke-width="1" />
        ${monogram.markup}

        <text x="166" y="220" text-anchor="middle" font-size="14" font-weight="700" fill="#F8FAFC" letter-spacing="1.2" class="sans">${esc(config.identity.name)}</text>
        <text x="166" y="239" text-anchor="middle" font-size="10" fill="#94A3B8">B.Tech CSE (AIML) · @${esc(config.identity.handle)}</text>

        <rect x="52" y="254" width="228" height="24" rx="12" fill="#060B18" stroke="#1E3A5F" />
        <circle cx="72" cy="266" r="3.2" fill="#10B981" filter="url(#id-glow)" />
        <text x="84" y="269.5" font-size="9.2" fill="#CBD5E1" letter-spacing="1">${esc(config.identity.location.toUpperCase())}</text>

        <text x="338" y="48" font-size="9.5" font-weight="700" fill="#38BDF8" letter-spacing="2">01 // ARCHITECT DOSSIER</text>
        <text x="962" y="48" text-anchor="end" font-size="9.2" fill="#64748B" letter-spacing="1.4">${mode === "endgame" ? "TARGET STATE: LEVEL 99" : "STATUS: BUILDING IN PUBLIC"}</text>

        <text x="338" y="88" font-size="25" font-weight="700" fill="#F8FAFC" class="sans">I architect full-stack web systems,</text>
        <text x="338" y="120" font-size="25" font-weight="700" fill="url(#id-highlight)" class="sans">applied AI engines &amp; tactile interfaces.</text>

        <text x="338" y="150" font-size="12.2" fill="#94A3B8" class="sans">Obsessed with real shipped systems, clean schemas, and software that feels physical to use.</text>

        ${pillarMarkup}

        <rect width="1000" height="320" filter="url(#id-grain)" pointer-events="none" />
      </g>

      <rect x="1" y="1" width="998" height="318" rx="18" fill="none" stroke="url(#id-rim)" stroke-width="1.2" />
    `,
  });
}

// ============================================================================
// STEP 2B — HD 90x31 PURE-TEXT ANIMATED COLOR ASCII SHOWCASE (1000x416)
// ============================================================================

function renderAsciiShowcase(): string {
  const portrait = bakeArchitectAsciiSvg({
    x: 42,
    y: 78,
    cols: 90,
    rows: 31,
    frames: 12,
    durationSec: 2.6,
    fontSize: 10.4,
    lineHeight: 10.0,
    classPrefix: "ov-asc",
  });

  const skillPulses = [
    { label: "TYPE-SAFE FULL-STACK", color: "#38BDF8", delay: "0s" },
    { label: "APPLIED AI & RAG", color: "#C084FC", delay: "0.7s" },
    { label: "SYSTEMS & DATABASES", color: "#F59E0B", delay: "1.4s" },
    { label: "INTERACTIVE MOTION", color: "#10B981", delay: "2.1s" },
  ];

  const skillRows = skillPulses
    .map((s, idx) => {
      const y = 248 + idx * 27;
      return `<g>
        <rect x="684" y="${y}" width="268" height="21" rx="5" fill="#070D1D" stroke="${s.color}" stroke-opacity="0.45" />
        <circle cx="698" cy="${y + 10.5}" r="3" fill="${s.color}" class="asc-pulse" style="animation-delay:${s.delay}" />
        <text x="710" y="${y + 14}" font-size="9.5" font-weight="700" fill="#E2E8F0" letter-spacing="1.2">${esc(s.label)}</text>
        <text x="942" y="${y + 13.8}" text-anchor="end" font-size="8.5" fill="${s.color}">ACTIVE</text>
      </g>`;
    })
    .join("");

  const paletteStops = [
    "#0B1324",
    "#132445",
    "#1D4ED8",
    "#38BDF8",
    "#7DD3FC",
    "#E0F2FE",
    "#FFFFFF",
    "#D8B4FE",
    "#C084FC",
    "#A855F7",
    "#6D28D9",
    "#F59E0B",
  ];

  const swatchBar = paletteStops
    .map(
      (c, idx) =>
        `<rect x="${684 + idx * 22.3}" y="366" width="19" height="6" rx="2" fill="${c}" />`,
    )
    .join("");

  return wrapSvg({
    width: 1000,
    height: 416,
    title: "Me, in Animated Color ASCII — 90x31 Pure SVG Text Engine",
    defs: `
      ${glowFilter("asc-glow", 3)}
      ${dropShadowFilter("asc-shadow", 8, 12, 0.5)}
      ${scanlinePattern("asc-scan", 0.16)}
      ${studioGrainFilter("asc-grain", 0.032)}

      <linearGradient id="asc-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#050814" />
        <stop offset="100%" stop-color="#04060E" />
      </linearGradient>

      <radialGradient id="asc-aura-l" cx="32%" cy="48%" r="44%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.18" />
        <stop offset="55%" stop-color="#A855F7" stop-opacity="0.1" />
        <stop offset="100%" stop-color="#04060E" stop-opacity="0" />
      </radialGradient>

      <linearGradient id="asc-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.58" />
        <stop offset="50%" stop-color="#A855F7" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#F59E0B" stop-opacity="0.45" />
      </linearGradient>

      <linearGradient id="asc-card" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0E172E" stop-opacity="0.82" />
        <stop offset="100%" stop-color="#070C1A" stop-opacity="0.94" />
      </linearGradient>
    `,
    styles: `
      ${portrait.styles}
      @keyframes ascPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.22; }
      }
      .asc-pulse { animation: ascPulse 2.6s ease-in-out infinite; }
    `,
    body: `
      <clipPath id="asc-clip"><rect x="1" y="1" width="998" height="414" rx="18" /></clipPath>
      <g clip-path="url(#asc-clip)">
        <rect width="1000" height="416" fill="url(#asc-bg)" />
        <rect width="1000" height="416" fill="url(#asc-aura-l)" />

        <g filter="url(#asc-shadow)">
          <rect x="24" y="24" width="618" height="368" rx="13" fill="#040712" stroke="#1E3A5F" stroke-width="1.2" />
          <path d="M 24 37 Q 24 24 37 24 H 629 Q 642 24 642 37 V 54 H 24 Z" fill="#0A1328" />
          <line x1="24" y1="54" x2="642" y2="54" stroke="#1E3A5F" stroke-width="1" />
        </g>

        <circle cx="44" cy="39" r="4" fill="#38BDF8" filter="url(#asc-glow)" />
        <circle cx="58" cy="39" r="4" fill="#A855F7" />
        <circle cx="72" cy="39" r="4" fill="#F59E0B" />
        <text x="90" y="42.5" font-size="9.5" font-weight="700" fill="#E2F4FF" letter-spacing="1.4">ASCII.RENDER // HOODED ARCHITECT</text>
        <text x="626" y="42.5" text-anchor="end" font-size="8.8" fill="#7DD3FC" letter-spacing="1">90×31 · 12F · 0 GIF</text>

        ${portrait.markup}

        <rect x="25" y="55" width="616" height="336" rx="11" fill="url(#asc-scan)" pointer-events="none" />

        <g filter="url(#asc-shadow)">
          <rect x="662" y="24" width="314" height="368" rx="13" fill="url(#asc-card)" stroke="#243B61" stroke-width="1" />
          <line x1="680" y1="25" x2="958" y2="25" stroke="#FFFFFF" stroke-opacity="0.22" />
        </g>

        <text x="684" y="52" font-size="9.2" font-weight="700" fill="#38BDF8" letter-spacing="1.8">02 // PURE-TEXT ENGINE</text>
        <text x="684" y="84" font-size="25" font-weight="700" fill="#FFFFFF" class="sans">Me, in ASCII</text>
        <text x="684" y="106" font-size="11" fill="#94A3B8" class="sans">Every pixel on the left is a colored text</text>
        <text x="684" y="122" font-size="11" fill="#94A3B8" class="sans">character: breathing, blinking &amp; scanning.</text>

        <g transform="translate(684, 140)">
          <line x1="0" y1="0" x2="268" y2="0" stroke="#1B2C4A" />
          <text x="0" y="18" font-size="9" fill="#64748B">RESOLUTION</text>
          <text x="268" y="18" text-anchor="end" font-size="9.5" font-weight="700" fill="#E2E8F0">90 × 31 GLYPHS</text>

          <line x1="0" y1="26" x2="268" y2="26" stroke="#1B2C4A" />
          <text x="0" y="44" font-size="9" fill="#64748B">ANIMATION</text>
          <text x="268" y="44" text-anchor="end" font-size="9.5" font-weight="700" fill="#7DD3FC">12 CSS KEYFRAMES</text>

          <line x1="0" y1="52" x2="268" y2="52" stroke="#1B2C4A" />
          <text x="0" y="70" font-size="9" fill="#64748B">MEDIA PAYLOAD</text>
          <text x="268" y="70" text-anchor="end" font-size="9.5" font-weight="700" fill="#10B981">0 GIF · 0 VIDEO · 0 JS</text>

          <line x1="0" y1="78" x2="268" y2="78" stroke="#1B2C4A" />
        </g>

        <text x="684" y="238" font-size="8.8" font-weight="700" fill="#94A3B8" letter-spacing="1.5">ACTIVE DISCIPLINES</text>
        ${skillRows}

        <text x="684" y="360" font-size="8.2" fill="#64748B" letter-spacing="1.2">12-STOP DUAL-RIM STUDIO LUT</text>
        ${swatchBar}

        <rect width="1000" height="416" filter="url(#asc-grain)" pointer-events="none" />
      </g>

      <rect x="1" y="1" width="998" height="414" rx="18" fill="none" stroke="url(#asc-rim)" stroke-width="1.2" />
    `,
  });
}

// ============================================================================
// STEP 3 — ILLUMINATED 3D-PERSPECTIVE TECH STACK DECK (1000x490)
// ============================================================================

function renderStackMonolith(config: ProfileConfig): string {
  const coreOrigin: IsoOrigin = { ox: 500, oy: 304 };

  const deckMeta = [
    {
      x: 28,
      y: 96,
      code: "01",
      accent: "#38BDF8",
      portX: 420,
      portY: 182,
      trace: "M 420 182 H 446 L 468 204 V 256",
      traceRev: "M 468 256 V 204 L 446 182 H 420",
      dur: "2.8s",
    },
    {
      x: 580,
      y: 96,
      code: "02",
      accent: "#10B981",
      portX: 580,
      portY: 182,
      trace: "M 580 182 H 554 L 532 204 V 256",
      traceRev: "M 532 256 V 204 L 554 182 H 580",
      dur: "3.2s",
    },
    {
      x: 28,
      y: 292,
      code: "03",
      accent: "#C084FC",
      portX: 420,
      portY: 378,
      trace: "M 420 378 H 446 L 468 356 V 322",
      traceRev: "M 468 322 V 356 L 446 378 H 420",
      dur: "3.0s",
    },
    {
      x: 580,
      y: 292,
      code: "04",
      accent: "#F59E0B",
      portX: 580,
      portY: 378,
      trace: "M 580 378 H 554 L 532 356 V 322",
      traceRev: "M 532 322 V 356 L 554 378 H 580",
      dur: "3.4s",
    },
  ];

  // Central floating 3D isometric obsidian core monolith
  const prismRimL = `${iso(coreOrigin, -36, 36, 14).x.toFixed(1)},${iso(coreOrigin, -36, 36, 14).y.toFixed(1)} ${iso(coreOrigin, 36, 36, 14).x.toFixed(1)},${iso(coreOrigin, 36, 36, 14).y.toFixed(1)}`;
  const prismRimR = `${iso(coreOrigin, 36, -36, 14).x.toFixed(1)},${iso(coreOrigin, 36, -36, 14).y.toFixed(1)} ${iso(coreOrigin, 36, 36, 14).x.toFixed(1)},${iso(coreOrigin, 36, 36, 14).y.toFixed(1)}`;
  const topCrownCenter = iso(coreOrigin, 0, 0, 62);

  const centralMonolith = `
    <!-- Ambient Floor Aura Under Central Prism -->
    <ellipse cx="500" cy="306" rx="76" ry="42" fill="url(#stk-core-aura)" />

    <!-- Orbital Telemetry Halo Around Prism -->
    <circle cx="500" cy="280" r="66" fill="none" stroke="#1E3A5F" stroke-width="1" stroke-dasharray="4 6" class="stk-spin-cw" />
    <circle cx="500" cy="280" r="56" fill="none" stroke="#38BDF8" stroke-opacity="0.4" stroke-width="1.1" stroke-dasharray="28 16 8 16" class="stk-spin-ccw" />

    <!-- Lower Isometric Pedestal Base -->
    ${isoBox(coreOrigin, {
      u0: -36,
      u1: 36,
      v0: -36,
      v1: 36,
      z0: 0,
      z1: 14,
      topFill: "url(#stk-pedestal-top)",
      leftFill: "#0B1326",
      rightFill: "#060A16",
      stroke: "#38BDF8",
      strokeWidth: 0.9,
      strokeOpacity: 0.5,
    })}
    <polyline points="${prismRimL}" fill="none" stroke="#38BDF8" stroke-width="1.7" filter="url(#stk-glow)" />
    <polyline points="${prismRimR}" fill="none" stroke="#C084FC" stroke-width="1.7" filter="url(#stk-glow)" />

    <!-- Illuminated Emitter Ring on Pedestal Top -->
    ${isoFlatRing(coreOrigin, 0, 0, 14.4, 24, 'fill="#061224" stroke="#38BDF8" stroke-width="1.2" opacity="0.9"')}

    <!-- Levitating Upper Core Monolith Prism -->
    <g class="stk-hover">
      ${isoBox(coreOrigin, {
        u0: -21,
        u1: 21,
        v0: -21,
        v1: 21,
        z0: 26,
        z1: 62,
        topFill: "url(#stk-prism-top)",
        leftFill: "url(#stk-prism-left)",
        rightFill: "url(#stk-prism-right)",
        stroke: "#7DD3FC",
        strokeWidth: 1.05,
        strokeOpacity: 0.85,
      })}
      <!-- Inner Luminous Core Band -->
      ${isoQuad(
        coreOrigin,
        [
          [-15, 21.2, 37],
          [15, 21.2, 37],
          [15, 21.2, 43],
          [-15, 21.2, 43],
        ],
        'fill="#38BDF8" opacity="0.88" filter="url(#stk-glow)"',
      )}
      ${isoQuad(
        coreOrigin,
        [
          [21.2, -15, 37],
          [21.2, 15, 37],
          [21.2, 15, 43],
          [21.2, -15, 43],
        ],
        'fill="#C084FC" opacity="0.88" filter="url(#stk-glow)"',
      )}
      <circle cx="${topCrownCenter.x.toFixed(1)}" cy="${topCrownCenter.y.toFixed(1)}" r="4.5" fill="#E0F2FE" filter="url(#stk-bloom)" />
    </g>

    <!-- Center Column Micro Telemetry Headers -->
    <g>
      <rect x="444" y="106" width="112" height="32" rx="7" fill="#091124" fill-opacity="0.88" stroke="#1E3A5F" />
      <text x="500" y="120" text-anchor="middle" font-size="8.2" font-weight="700" fill="#7DD3FC" letter-spacing="1.6">CORE.BUS</text>
      <text x="500" y="132" text-anchor="middle" font-size="8" fill="#64748B">16 VECTOR NODES</text>

      <rect x="444" y="422" width="112" height="32" rx="7" fill="#091124" fill-opacity="0.88" stroke="#1E3A5F" />
      <text x="500" y="436" text-anchor="middle" font-size="8.2" font-weight="700" fill="#C084FC" letter-spacing="1.4">PURE VECTOR</text>
      <text x="500" y="448" text-anchor="middle" font-size="8" fill="#64748B">ZERO BADGES</text>
    </g>
  `;

  // Render all 4 decks, keycaps, and circuit bus connections
  const deckBlocks = config.stack
    .slice(0, 4)
    .map((group, idx) => {
      const m = deckMeta[idx];
      if (!m) return "";

      const keycaps = group.items
        .slice(0, 4)
        .map((item, itemIdx) => {
          const col = itemIdx % 2;
          const row = Math.floor(itemIdx / 2);
          const kx = m.x + 14 + col * 188;
          const ky = m.y + 42 + row * 61;
          const kw = 176;
          const kh = 53;

          const icon = getTechIcon(item.name);
          const isCore = item.level === "core";
          const statusColor = isCore ? icon.accent : "#F59E0B";
          const statusText = isCore ? "CORE" : "BUILDING";

          return `<g>
            <!-- 3D Extruded Keycap Base Skirt -->
            <rect x="${kx}" y="${ky + 4}" width="${kw}" height="${kh - 2}" rx="9" fill="#040814" stroke="#0F1B33" stroke-width="1" />
            <!-- Elevated Glass Keycap Top Face -->
            <rect x="${kx}" y="${ky}" width="${kw}" height="${kh - 4}" rx="9" fill="url(#stk-keycap-face)" stroke="${isCore ? icon.accent : "#334155"}" stroke-opacity="${isCore ? "0.45" : "0.75"}" stroke-width="1" />
            <!-- Top Specular Bevel Edge -->
            <line x1="${kx + 10}" y1="${ky + 1}" x2="${kx + kw - 10}" y2="${ky + 1}" stroke="#FFFFFF" stroke-opacity="0.24" stroke-width="0.9" />

            <!-- Recessed Glowing Brand Icon Well -->
            <rect x="${kx + 9}" y="${ky + 8.5}" width="32" height="32" rx="7" fill="#050A17" stroke="${icon.accent}" stroke-opacity="0.52" stroke-width="1" />
            <g transform="translate(${kx + 13}, ${ky + 12.5})">${icon.markup}</g>

            <!-- Skill Name + Live Status Micro Telemetry -->
            <text x="${kx + 50}" y="${ky + 22.5}" font-size="11.2" font-weight="700" fill="#F8FAFC" class="sans">${esc(item.name)}</text>
            <circle cx="${kx + 53.5}" cy="${ky + 34.5}" r="2.4" fill="${statusColor}" class="${isCore ? "" : "stk-cal-pulse"}" />
            <text x="${kx + 61}" y="${ky + 37.5}" font-size="8.2" font-weight="700" fill="${isCore ? "#94A3B8" : "#F59E0B"}" letter-spacing="1">${statusText}</text>

            <!-- Brand LED Underglow Bar Along Keycap Rim -->
            <rect x="${kx + 50}" y="${ky + 43.5}" width="${isCore ? 114 : 68}" height="2" rx="1" fill="${icon.accent}" opacity="${isCore ? "0.78" : "0.45"}" />
          </g>`;
        })
        .join("");

      return `<g>
        <!-- Chamfered Circuit Bus Trace to Central Monolith -->
        <path d="${m.trace}" fill="none" stroke="#172542" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
        <path d="${m.trace}" fill="none" stroke="${m.accent}" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />

        <!-- Outbound Luminous Signal Packet -->
        <circle r="3.4" fill="${m.accent}" filter="url(#stk-glow)">
          <animateMotion dur="${m.dur}" repeatCount="indefinite" path="${m.trace}" />
        </circle>
        <!-- Return Telemetry Pulse -->
        <circle r="2.3" fill="#FFFFFF" opacity="0.88" filter="url(#stk-glow)">
          <animateMotion dur="${m.dur}" begin="-1.4s" repeatCount="indefinite" path="${m.traceRev}" />
        </circle>

        <!-- Deck Bus Terminal Socket -->
        <circle cx="${m.portX}" cy="${m.portY}" r="4.5" fill="#060C1A" stroke="${m.accent}" stroke-width="1.5" />
        <circle cx="${m.portX}" cy="${m.portY}" r="2" fill="${m.accent}" />

        <!-- Sculpted Frosted-Glass Quadrant Deck -->
        <g filter="url(#stk-shadow)">
          <rect x="${m.x}" y="${m.y}" width="392" height="172" rx="13" fill="url(#stk-deck-bg)" stroke="url(#stk-deck-rim)" stroke-width="1" />
          <line x1="${m.x + 16}" y1="${m.y + 1}" x2="${m.x + 376}" y2="${m.y + 1}" stroke="${m.accent}" stroke-opacity="0.6" stroke-width="1.5" />
        </g>

        <!-- Quadrant Deck Header -->
        <circle cx="${m.x + 20}" cy="${m.y + 21}" r="3.2" fill="${m.accent}" filter="url(#stk-glow)" />
        <text x="${m.x + 32}" y="${m.y + 24.5}" font-size="9.8" font-weight="700" fill="#F8FAFC" letter-spacing="1.6">${esc(group.group)}</text>
        <text x="${m.x + 376}" y="${m.y + 24.5}" text-anchor="end" font-size="8.6" font-weight="700" fill="${m.accent}" letter-spacing="1.4">DECK ${m.code}</text>

        ${keycaps}
      </g>`;
    })
    .join("");

  return wrapSvg({
    width: 1000,
    height: 490,
    title: "Illuminated 3D-Perspective Engineering Stack Deck",
    defs: `
      ${glowFilter("stk-glow", 3.2)}
      ${studioBloomFilter("stk-bloom", 2.2, 7.5)}
      ${dropShadowFilter("stk-shadow", 8, 12, 0.5)}
      ${studioGrainFilter("stk-grain", 0.036)}

      <linearGradient id="stk-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#050814" />
        <stop offset="50%" stop-color="#080F22" />
        <stop offset="100%" stop-color="#04060E" />
      </linearGradient>

      <radialGradient id="stk-bloom-c" cx="50%" cy="56%" r="36%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.22" />
        <stop offset="52%" stop-color="#A855F7" stop-opacity="0.1" />
        <stop offset="100%" stop-color="#050814" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="stk-bloom-tl" cx="14%" cy="18%" r="36%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.14" />
        <stop offset="100%" stop-color="#050814" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="stk-bloom-br" cx="88%" cy="84%" r="34%">
        <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.13" />
        <stop offset="100%" stop-color="#050814" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="stk-core-aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.34" />
        <stop offset="58%" stop-color="#A855F7" stop-opacity="0.14" />
        <stop offset="100%" stop-color="#050814" stop-opacity="0" />
      </radialGradient>

      <linearGradient id="stk-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.58" />
        <stop offset="50%" stop-color="#A855F7" stop-opacity="0.26" />
        <stop offset="100%" stop-color="#F59E0B" stop-opacity="0.46" />
      </linearGradient>

      <linearGradient id="stk-deck-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#101A33" stop-opacity="0.82" />
        <stop offset="100%" stop-color="#070D1D" stop-opacity="0.94" />
      </linearGradient>

      <linearGradient id="stk-deck-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.24" />
        <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.14" />
      </linearGradient>

      <linearGradient id="stk-keycap-face" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#152342" />
        <stop offset="100%" stop-color="#0A1226" />
      </linearGradient>

      <linearGradient id="stk-title-grad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#38BDF8" />
        <stop offset="55%" stop-color="#818CF8" />
        <stop offset="100%" stop-color="#C084FC" />
      </linearGradient>

      <linearGradient id="stk-pedestal-top" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1B2A4D" />
        <stop offset="100%" stop-color="#0B1326" />
      </linearGradient>

      <linearGradient id="stk-prism-top" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.55" />
        <stop offset="100%" stop-color="#1E3A8A" stop-opacity="0.85" />
      </linearGradient>

      <linearGradient id="stk-prism-left" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#172A4D" />
        <stop offset="100%" stop-color="#091226" />
      </linearGradient>

      <linearGradient id="stk-prism-right" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#221847" />
        <stop offset="100%" stop-color="#0B0B1E" />
      </linearGradient>
    `,
    styles: `
      @keyframes stkHover {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-7px); }
      }
      @keyframes stkSpinCw {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes stkSpinCcw {
        from { transform: rotate(360deg); }
        to { transform: rotate(0deg); }
      }
      @keyframes stkCalPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.2; }
      }
      .stk-hover { animation: stkHover 3.6s ease-in-out infinite; }
      .stk-spin-cw { transform-origin: 500px 280px; animation: stkSpinCw 26s linear infinite; }
      .stk-spin-ccw { transform-origin: 500px 280px; animation: stkSpinCcw 18s linear infinite; }
      .stk-cal-pulse { animation: stkCalPulse 1.9s ease-in-out infinite; }
    `,
    body: `
      <clipPath id="stk-clip"><rect x="1" y="1" width="998" height="488" rx="18" /></clipPath>
      <g clip-path="url(#stk-clip)">
        <rect width="1000" height="490" fill="url(#stk-bg)" />
        <rect width="1000" height="490" fill="url(#stk-bloom-c)" />
        <rect width="1000" height="490" fill="url(#stk-bloom-tl)" />
        <rect width="1000" height="490" fill="url(#stk-bloom-br)" />

        <!-- Top Editorial Header Strip -->
        <text x="32" y="42" font-size="9.5" font-weight="700" fill="#38BDF8" letter-spacing="2">03 // TECHNICAL ARCHITECTURE</text>
        <text x="32" y="72" font-size="25" font-weight="700" fill="#F8FAFC" class="sans">Illuminated </text>
        <text x="172" y="72" font-size="25" font-weight="700" fill="url(#stk-title-grad)" class="sans">Stack Deck</text>

        <!-- Clean Legend Chips (Top Right) -->
        <g>
          <rect x="650" y="34" width="152" height="28" rx="14" fill="#091226" stroke="#1E3A5F" />
          <circle cx="668" cy="48" r="3.4" fill="#38BDF8" filter="url(#stk-glow)" />
          <text x="680" y="51.5" font-size="9" font-weight="700" fill="#E2E8F0" letter-spacing="1.2">CORE PRODUCTION</text>

          <rect x="814" y="34" width="154" height="28" rx="14" fill="#091226" stroke="#422D14" />
          <circle cx="832" cy="48" r="3.4" fill="#F59E0B" class="stk-cal-pulse" />
          <text x="844" y="51.5" font-size="9" font-weight="700" fill="#FDE68A" letter-spacing="1.2">ACTIVE BUILDING</text>
        </g>

        <!-- 4 Illuminated Decks + Bidirectional PCB Data Bus -->
        ${deckBlocks}

        <!-- Central Levitating 3D Isometric Core Monolith -->
        ${centralMonolith}

        <rect width="1000" height="490" filter="url(#stk-grain)" pointer-events="none" />
      </g>

      <rect x="1" y="1" width="998" height="488" rx="18" fill="none" stroke="url(#stk-rim)" stroke-width="1.2" />
    `,
  });
}

// ============================================================================
// STEP 4 — COLLECTIBLE PROJECT VAULT HEADER BANNER (1000x96)
// ============================================================================

function renderProjectsHeader(
  unlockedCount: number,
  totalCount: number,
  mode: RenderMode,
): string {
  const segs = Array.from({ length: totalCount }, (_, i) => {
    const active = i < unlockedCount;
    const x = 758 + i * 33;
    const col = i === 0 ? "#FF6B2B" : i === 5 ? "#818CF8" : "#38BDF8";
    return `<rect x="${x}" y="58" width="27" height="7" rx="2" fill="${active ? col : "#17223B"}" opacity="${active ? "0.95" : "0.65"}" />`;
  }).join("");

  return wrapSvg({
    width: 1000,
    height: 96,
    title: "Mounted Cartridges — Collectible Project Vault",
    defs: `
      ${glowFilter("ph-glow", 3)}
      ${studioGrainFilter("ph-grain", 0.032)}
      <linearGradient id="ph-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#060B18" />
        <stop offset="100%" stop-color="#040712" />
      </linearGradient>
      <linearGradient id="ph-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.58" />
        <stop offset="50%" stop-color="#A855F7" stop-opacity="0.26" />
        <stop offset="100%" stop-color="#F59E0B" stop-opacity="0.48" />
      </linearGradient>
      <linearGradient id="ph-title" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#38BDF8" />
        <stop offset="55%" stop-color="#C084FC" />
        <stop offset="100%" stop-color="#F59E0B" />
      </linearGradient>
    `,
    body: `
      <clipPath id="ph-clip"><rect x="1" y="1" width="998" height="94" rx="16" /></clipPath>
      <g clip-path="url(#ph-clip)">
        <rect width="1000" height="96" fill="url(#ph-bg)" />

        <text x="32" y="34" font-size="9.5" font-weight="700" fill="#38BDF8" letter-spacing="2">04 // COLLECTIBLE PROJECT VAULT</text>
        <text x="32" y="68" font-size="25" font-weight="700" fill="#F8FAFC" class="sans">Mounted </text>
        <text x="152" y="68" font-size="25" font-weight="700" fill="url(#ph-title)" class="sans">Cartridges</text>

        <text x="348" y="64" font-size="11.2" fill="#94A3B8" class="sans">Click any unlocked cassette to inspect source code.</text>

        <!-- Unlock Progress Counter -->
        <rect x="742" y="20" width="226" height="56" rx="10" fill="#0B1326" stroke="#1E3A5F" />
        <circle cx="760" cy="38" r="3.4" fill="${unlockedCount === totalCount ? "#10B981" : "#F59E0B"}" filter="url(#ph-glow)" />
        <text x="772" y="41.5" font-size="9.2" font-weight="700" fill="#E2E8F0" letter-spacing="1.2">${unlockedCount} / ${totalCount} UNLOCKED</text>
        <text x="954" y="41.5" text-anchor="end" font-size="8.4" font-weight="700" fill="#7DD3FC">${mode.toUpperCase()}</text>
        ${segs}

        <rect width="1000" height="96" filter="url(#ph-grain)" pointer-events="none" />
      </g>
      <rect x="1" y="1" width="998" height="94" rx="16" fill="none" stroke="url(#ph-rim)" stroke-width="1.2" />
    `,
  });
}

// ============================================================================
// THEME COMPILER ASSEMBLY
// ============================================================================

export const overdriveStudioTheme: ThemeCompiler = {
  id: "overdrive-studio",
  name: "OVERDRIVE // Cyber-Studio",
  subtitle:
    "Complete Masterpiece — 3D Studio Hero, Editorial Dossier, 90x31 Color ASCII, Illuminated Stack, 3x2 Cartridges, 52W 3D City, Neon Snake & Glass Portal",
  badge: "COMPLETE // V1.0",
  supportsShapeshift: false,
  compile(config, telemetry, mode) {
    // Hydrate live unlocked cartridges with real GitHub repo telemetry when available
    const projects = config.projects[mode].map((p) => {
      if (mode !== "live" || p.status === "LOCKED" || !telemetry.repoStats)
        return p;
      const repoSlug =
        p.repoUrl.split("/").pop()?.toLowerCase() ?? p.id.toLowerCase();
      const liveRepo = telemetry.repoStats[repoSlug];
      if (!liveRepo) return p;
      return {
        ...p,
        stars: liveRepo.stars,
        language: liveRepo.language,
        lastSignal: liveRepo.lastSignal,
      };
    });

    const unlockedCount = projects.filter((p) => p.status !== "LOCKED").length;

    const heroSvg = renderHeroStudio(config, telemetry, mode);
    const identitySvg = renderIdentityDossier(config, telemetry, mode);
    const asciiSvg = renderAsciiShowcase();
    const stackSvg = renderStackMonolith(config);
    const projectsHeaderSvg = renderProjectsHeader(
      unlockedCount,
      projects.length,
      mode,
    );
    const contribCitySvg = renderContribCity52W(telemetry, mode);
    const snakeArenaSvg = renderSnakeArena(telemetry);
    const contactPortalSvg = renderContactPortal(config);

    const linkKinds: Array<{
      kind: LinkButtonKind;
      href: string;
      alt: string;
    }> = [
      { kind: "linkedin", href: config.identity.linkedinUrl, alt: "LinkedIn" },
      { kind: "email", href: config.identity.email, alt: "Email" },
      {
        kind: "instagram",
        href: config.identity.instagramUrl,
        alt: "Instagram",
      },
      {
        kind: "repos",
        href: `${config.identity.githubUrl}?tab=repositories`,
        alt: "All Repositories",
      },
    ];

    const linkAssets = linkKinds.map((l) => ({
      path: `assets/links/${l.kind}.svg`,
      content: renderGlassLinkButton(l.kind),
    }));

    const cartridgeAssets = projects.map((p) => ({
      path: `assets/cartridges/${p.id}.svg`,
      content: renderCollectibleCartridge(p),
    }));

    const rows: string[] = [];
    for (let i = 0; i < projects.length; i += 3) {
      const slice = projects.slice(i, i + 3);
      const rowHtml = slice
        .map(
          (p) =>
            `<a href="${p.repoUrl}"><img src="./assets/cartridges/${p.id}.svg" width="32%" alt="${esc(p.title)} — ${esc(p.subtitle)}" /></a>`,
        )
        .join("\n");
      rows.push(rowHtml);
    }

    const linkDockHtml = linkKinds
      .map(
        (l) =>
          `<a href="${l.href}"><img src="./assets/links/${l.kind}.svg" width="23.5%" alt="${esc(l.alt)}" /></a>`,
      )
      .join("\n");

    const readme = `<div align="center">

<img src="./assets/hero-studio.svg" width="100%" alt="${esc(config.identity.name)} — Overdrive Living Cyber-Studio" />

<br/><br/>

<img src="./assets/identity-dossier.svg" width="100%" alt="${esc(config.identity.name)} — Editorial Identity Dossier" />

<br/><br/>

<img src="./assets/ascii-portrait.svg" width="100%" alt="${esc(config.identity.name)} — 90x31 Pure-Text Animated Color ASCII" />

<sub>Every pixel above is a colored text character inside SVG: the hood ripples, the visor sweeps &amp; blinks, and code rain drifts behind. No video, no GIF, no JS.</sub>

<br/><br/>

<img src="./assets/stack-monolith.svg" width="100%" alt="${esc(config.identity.name)} — Illuminated 3D-Perspective Stack Deck" />

<br/><br/>

<img src="./assets/projects-header.svg" width="100%" alt="Mounted Cartridges — Collectible Project Vault" />

<br/><br/>

${rows.join("\n<br/>\n")}

<sub>Click any unlocked cassette to inspect the repository. Sealed vault cartridges unlock automatically as each flagship build ships.</sub>

<br/><br/>

<img src="./assets/contrib-city-52w.svg" width="100%" alt="52-Week 3D Neon Contribution Metropolis" />

<br/><br/>

<img src="./assets/snake-arena.svg" width="100%" alt="52-Week Neon Contribution Snake Arena and Latest Commit Signal" />

<br/><br/>

<a href="${config.identity.linkedinUrl}"><img src="./assets/contact-portal.svg" width="100%" alt="Save-Point Contact Portal" /></a>

<br/><br/>

${linkDockHtml}

<br/><br/>

<details>
<summary><b>SYSTEM ARCHITECTURE // HOW THIS PROFILE IS COMPILED</b></summary>
<br/>

Every visual above is a standalone animated SVG compiled from <code>profile.config.json</code> and live GitHub GraphQL telemetry via a strict TypeScript compiler + GitHub Actions cron pipeline. Zero JavaScript executes inside GitHub Markdown, and zero flaky third-party stat servers are used.

| Subsystem | Engineering Technique |
|---|---|
| Cyber-Studio Hero | Mathematically projected 3D isometric workstation + 36-frame Euler-rotated 3D hologram + chamfered vector-path display typography |
| Pure-Text Color ASCII | 90x31 aspect-corrected SDF portrait compiled into 12 frames of run-length-batched colored SVG <code>&lt;tspan&gt;</code> text (0 GIFs, 0 video) |
| Illuminated Stack Deck | 16 bespoke vector brand logos mounted on extruded 3D glass keycaps wired to a levitating isometric core via SMIL <code>&lt;animateMotion&gt;</code> buses |
| Collectible Vault | Clickable 3x2 physical NVMe data cassettes with unique animated cover art per build and laser-scanned blast shutters on locked milestones |
| 52-Week 3D Metropolis | 364-day low-angle axonometric skyscraper skyline + 9-segment SMIL contribution snake rebuilt automatically every 6 hours via GitHub Actions |

</details>

<sub>Compiled with TypeScript &amp; pure SVG shaders · <a href="${config.identity.githubUrl}">${esc(config.identity.handle)}</a></sub>

</div>
`;

    return {
      id: this.id,
      name: this.name,
      subtitle: this.subtitle,
      badge: this.badge,
      supportsShapeshift: this.supportsShapeshift,
      readme,
      assets: [
        { path: "assets/hero-studio.svg", content: heroSvg },
        { path: "assets/identity-dossier.svg", content: identitySvg },
        { path: "assets/ascii-portrait.svg", content: asciiSvg },
        { path: "assets/stack-monolith.svg", content: stackSvg },
        { path: "assets/projects-header.svg", content: projectsHeaderSvg },
        { path: "assets/contrib-city-52w.svg", content: contribCitySvg },
        { path: "assets/snake-arena.svg", content: snakeArenaSvg },
        { path: "assets/contact-portal.svg", content: contactPortalSvg },
        ...cartridgeAssets,
        ...linkAssets,
      ],
    };
  },
};
