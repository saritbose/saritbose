import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchGitHubTelemetry } from "./engine/github-telemetry";
import type { ProfileConfig } from "./engine/types";
import { twilightNeuronTheme } from "./themes/v7-twilight-neuron";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const V7_CACHE_DIR = path.join(ROOT, "assets-cache", "v7");
const V7_WEBP_FILES = [
  "hero-neuron-dark.webp",
  "hero-neuron-light.webp",
  "nyz-spotlight-dark.webp",
  "nyz-spotlight-light.webp",
];

function resolveOutDir(argv: string[]): string {
  const flag = argv.find((arg) => arg.startsWith("--out-dir="));
  if (!flag) return ROOT;
  const custom = flag.slice("--out-dir=".length).trim();
  return custom ? path.resolve(ROOT, custom) : ROOT;
}

async function exportProd(): Promise<void> {
  const started = performance.now();
  const outDir = resolveOutDir(process.argv.slice(2));
  const rawConfig = await readFile(
    path.join(ROOT, "config", "profile.config.json"),
    "utf8",
  );
  const config = JSON.parse(rawConfig) as ProfileConfig;

  const hasToken = Boolean(process.env.GITHUB_TOKEN?.trim());
  const telemetry = await fetchGitHubTelemetry(
    config.identity.handle,
    process.env.GITHUB_TOKEN,
  );
  const usedLiveApi = Boolean(telemetry.repoStats);

  const compiled = twilightNeuronTheme.compile(config, telemetry, "live");

  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "README.md"), compiled.readme, "utf8");

  let svgCount = 0;
  for (const asset of compiled.assets) {
    const assetPath = path.join(outDir, asset.path);
    await mkdir(path.dirname(assetPath), { recursive: true });
    await writeFile(assetPath, asset.content, "utf8");
    svgCount += 1;
  }

  const targetAssetsDir = path.join(outDir, "assets");
  await mkdir(targetAssetsDir, { recursive: true });
  let webpCount = 0;
  for (const webpName of V7_WEBP_FILES) {
    const src = path.join(V7_CACHE_DIR, webpName);
    if (!existsSync(src)) {
      throw new Error(
        `Missing pre-rendered WebP cache asset: ${src}. Commit assets-cache/v7/*.webp or run npm run render:webgl.`,
      );
    }
    await copyFile(src, path.join(targetAssetsDir, webpName));
    webpCount += 1;
  }

  const elapsed = (performance.now() - started).toFixed(0);
  console.log(
    `[EXPORT-PROD] ${twilightNeuronTheme.id} (live) -> ${outDir}\n` +
      `  source: ${usedLiveApi ? "GitHub GraphQL (live)" : hasToken ? "Fallback (API unavailable)" : "Fallback (no GITHUB_TOKEN)"}\n` +
      `  stats: commits=${telemetry.commitsYear}, streak=${telemetry.currentStreak}d, stars=${telemetry.totalStars}, mergedPRs=${telemetry.mergedPRs}, latest=${telemetry.latestCommit.repo}\n` +
      `  wrote: README.md, ${svgCount} SVGs, ${webpCount} WebP loops in ${elapsed}ms`,
  );
}

exportProd().catch((err) => {
  console.error("Production export failed:", err);
  process.exit(1);
});
