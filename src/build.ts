import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { getLocalTelemetry } from "./engine/github-telemetry";
import type { ProfileConfig, RenderMode } from "./engine/types";
import { THEME_COMPILERS } from "./themes/index";

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const V7_CACHE_DIR = path.join(ROOT, "assets-cache", "v7");
const V7_WEBP_FILES = [
  "hero-neuron-dark.webp",
  "hero-neuron-light.webp",
  "nyz-spotlight-dark.webp",
  "nyz-spotlight-light.webp",
];

interface ManifestEntry {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  supportsShapeshift: boolean;
}

async function ensureV7WebpCache(): Promise<void> {
  const missing = V7_WEBP_FILES.filter(
    (name) => !existsSync(path.join(V7_CACHE_DIR, name)),
  );
  if (missing.length === 0) return;

  console.log(
    `  [CACHE MISS] Missing ${missing.join(", ")} — running deterministic WebGL renderer...`,
  );
  const tsxBin = path.join(ROOT, "node_modules", ".bin", "tsx");
  const scriptPath = path.join(ROOT, "scripts", "render-webgl.ts");
  await execFileAsync(tsxBin, [scriptPath], {
    cwd: ROOT,
    maxBuffer: 10 * 1024 * 1024,
  });
}

async function cookAll(): Promise<void> {
  const started = performance.now();
  const rawConfig = await readFile(
    path.join(ROOT, "config/profile.config.json"),
    "utf8",
  );
  const config = JSON.parse(rawConfig) as ProfileConfig;

  const hasV7 = THEME_COMPILERS.some((t) => t.id === "v7-twilight-neuron");
  if (hasV7) {
    await ensureV7WebpCache();
  }

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  const modes: RenderMode[] = ["live", "endgame"];
  const manifest: ManifestEntry[] = [];

  for (const compiler of THEME_COMPILERS) {
    manifest.push({
      id: compiler.id,
      name: compiler.name,
      subtitle: compiler.subtitle,
      badge: compiler.badge,
      supportsShapeshift: compiler.supportsShapeshift,
    });

    for (const mode of modes) {
      const telemetry = getLocalTelemetry(mode);
      const compiled = compiler.compile(config, telemetry, mode);
      const outDir = path.join(DIST, compiler.id, mode);

      await mkdir(outDir, { recursive: true });
      await writeFile(path.join(outDir, "README.md"), compiled.readme, "utf8");

      for (const asset of compiled.assets) {
        const assetPath = path.join(outDir, asset.path);
        await mkdir(path.dirname(assetPath), { recursive: true });
        await writeFile(assetPath, asset.content, "utf8");
      }

      if (compiler.id === "v7-twilight-neuron") {
        const targetAssets = path.join(outDir, "assets");
        await mkdir(targetAssets, { recursive: true });
        for (const webpName of V7_WEBP_FILES) {
          await copyFile(
            path.join(V7_CACHE_DIR, webpName),
            path.join(targetAssets, webpName),
          );
        }
      }
    }

    console.log(`  [COOKED] ${compiler.id} (${compiler.name})`);
  }

  await writeFile(
    path.join(DIST, "manifest.json"),
    JSON.stringify(
      { builtAt: new Date().toISOString(), themes: manifest },
      null,
      2,
    ),
    "utf8",
  );

  const elapsed = (performance.now() - started).toFixed(0);
  console.log(
    `\nProfile Forge compiled ${THEME_COMPILERS.length} theme(s) x 2 modes in ${elapsed}ms.`,
  );
}

cookAll().catch((err) => {
  console.error("Forge build failed:", err);
  process.exit(1);
});
