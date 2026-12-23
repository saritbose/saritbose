import type {
  LanguageShare,
  RenderMode,
  RepoTelemetry,
  TelemetrySnapshot,
} from "./types";

/** Generates a deterministic 52x7 (364-day) daily commit grid for local Showroom previews. */
function buildPreviewDailyGrid(mode: RenderMode): number[] {
  const days: number[] = [];
  for (let w = 0; w < 52; w++) {
    const momentum = 0.32 + (w / 51) * 0.68;
    const sprintWave =
      0.55 + 0.45 * Math.sin(w * 0.42 + (mode === "endgame" ? 1.1 : 0.3));

    for (let d = 0; d < 7; d++) {
      const seed = Math.abs(
        Math.sin(
          (w * 7 + d + 1) * 12.9898 + (mode === "endgame" ? 78.23 : 41.17),
        ),
      );
      const weekendBias = d === 0 || d === 6 ? 0.72 : 1.08;
      const intensity = seed * momentum * sprintWave * weekendBias;

      if (mode === "endgame") {
        const spike = seed > 0.86 && w > 18 ? 7 : 0;
        const count =
          intensity < 0.14
            ? 0
            : Math.max(1, Math.round(intensity * 13) + spike);
        days.push(count);
      } else {
        const recentBoost = w >= 42 ? 1.55 : 0.75;
        const val = intensity * recentBoost;
        const count = val < 0.28 ? 0 : Math.max(1, Math.round(val * 7));
        days.push(count);
      }
    }
  }
  return days;
}

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return "LIVE";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function computeCurrentStreak(dailyCounts: number[]): number {
  let streak = 0;
  let idx = dailyCounts.length - 1;
  // Allow today to still be 0 if user hasn't pushed yet today
  if (idx >= 0 && (dailyCounts[idx] ?? 0) === 0) {
    idx -= 1;
  }
  while (idx >= 0 && (dailyCounts[idx] ?? 0) > 0) {
    streak += 1;
    idx -= 1;
  }
  return streak;
}

export function getLocalTelemetry(mode: RenderMode): TelemetrySnapshot {
  const dailyContributions = buildPreviewDailyGrid(mode);

  if (mode === "endgame") {
    return {
      mode: "endgame",
      commitsYear: 1482,
      currentStreak: 94,
      totalStars: 923,
      mergedPRs: 41,
      publicRepos: 18,
      level: 99,
      xpPercent: 96,
      latestCommit: {
        repo: "saritbose/vectorforge",
        message: "perf(hnsw): cut p95 hybrid retrieval latency to 142ms",
        when: "18m ago",
      },
      weeklyActivity: [22, 31, 28, 44, 39, 52, 48, 61, 55, 67, 72, 84],
      dailyContributions,
      languages: [
        { name: "TypeScript", percent: 48, color: "#3178C6" },
        { name: "Python", percent: 26, color: "#3776AB" },
        { name: "SQL / PG", percent: 14, color: "#10B981" },
        { name: "Shell / Docker", percent: 12, color: "#F59E0B" },
      ],
      updatedAtIso: new Date().toISOString(),
    };
  }

  return {
    mode: "live",
    commitsYear: 124,
    currentStreak: 5,
    totalStars: 6,
    mergedPRs: 2,
    publicRepos: 6,
    level: 14,
    xpPercent: 35,
    latestCommit: {
      repo: "saritbose/Nyz-OS",
      message: "feat(chaos): add 60fps rigid-body physics & desktop daemon",
      when: "ACTIVE",
    },
    weeklyActivity: [4, 7, 3, 9, 12, 8, 15, 11, 18, 14, 21, 26],
    dailyContributions,
    languages: [
      { name: "TypeScript", percent: 54, color: "#3178C6" },
      { name: "JavaScript", percent: 24, color: "#F7DF1E" },
      { name: "Python", percent: 14, color: "#3776AB" },
      { name: "CSS / SQL", percent: 8, color: "#38BDF8" },
    ],
    updatedAtIso: new Date().toISOString(),
  };
}

/**
 * Production GraphQL fetcher executed inside GitHub Actions every 6 hours.
 * Pulls live 52-week contribution counts, streak, stars, merged PRs, and latest commit.
 */
export async function fetchGitHubTelemetry(
  username: string,
  token?: string,
): Promise<TelemetrySnapshot> {
  const fallback = getLocalTelemetry("live");
  if (!token) return fallback;

  const query = `
    query($login: String!) {
      user(login: $login) {
        repositories(
          first: 40
          ownerAffiliations: OWNER
          isFork: false
          privacy: PUBLIC
          orderBy: { field: PUSHED_AT, direction: DESC }
        ) {
          totalCount
          nodes {
            name
            nameWithOwner
            stargazerCount
            pushedAt
            primaryLanguage { name color }
            languages(first: 5, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name color }
              }
            }
            defaultBranchRef {
              target {
                ... on Commit {
                  history(first: 1) {
                    nodes {
                      messageHeadline
                      committedDate
                    }
                  }
                }
              }
            }
          }
        }
        pullRequests(states: MERGED) { totalCount }
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "profile-forge-v7",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, variables: { login: username } }),
    });

    if (!res.ok) return fallback;

    interface RepoNode {
      name: string;
      nameWithOwner: string;
      stargazerCount: number;
      pushedAt: string;
      primaryLanguage: { name: string; color: string } | null;
      languages: {
        edges: Array<{ size: number; node: { name: string; color: string } }>;
      };
      defaultBranchRef: {
        target: {
          history?: {
            nodes: Array<{ messageHeadline: string; committedDate: string }>;
          };
        } | null;
      } | null;
    }

    const json = (await res.json()) as {
      data?: {
        user?: {
          repositories: { totalCount: number; nodes: RepoNode[] };
          pullRequests: { totalCount: number };
          contributionsCollection: {
            contributionCalendar: {
              totalContributions: number;
              weeks: Array<{
                contributionDays: Array<{ contributionCount: number }>;
              }>;
            };
          };
        };
      };
    };

    const user = json.data?.user;
    if (!user) return fallback;

    const repos = user.repositories.nodes;
    const totalStars = repos.reduce((sum, r) => sum + r.stargazerCount, 0);

    // Map per-repo live stats so unlocked cartridges display real star counts & timestamps
    const repoStats: Record<string, RepoTelemetry> = {};
    for (const r of repos) {
      repoStats[r.name.toLowerCase()] = {
        stars: r.stargazerCount,
        language: r.primaryLanguage?.name ?? "TypeScript",
        lastSignal: formatRelativeTime(r.pushedAt),
      };
    }

    // Aggregate top 4 languages across public repos
    const langTotals = new Map<string, { size: number; color: string }>();
    for (const r of repos) {
      for (const edge of r.languages.edges) {
        const prev = langTotals.get(edge.node.name);
        langTotals.set(edge.node.name, {
          size: (prev?.size ?? 0) + edge.size,
          color: edge.node.color || "#38BDF8",
        });
      }
    }
    const sortedLangs = Array.from(langTotals.entries())
      .sort((a, b) => b[1].size - a[1].size)
      .slice(0, 4);
    const totalBytes = sortedLangs.reduce((s, [, v]) => s + v.size, 0);
    const languages: LanguageShare[] =
      totalBytes > 0
        ? sortedLangs.map(([name, v]) => ({
            name,
            percent: Math.max(1, Math.round((v.size / totalBytes) * 100)),
            color: v.color,
          }))
        : fallback.languages;

    // Normalize 52 weeks x 7 days (364 cells) while keeping actual unpadded days for streak accuracy
    const allWeeks = user.contributionsCollection.contributionCalendar.weeks;
    const rawWeeks = allWeeks.slice(-52);
    const orderedActualDays = allWeeks.flatMap((w) =>
      w.contributionDays.map((d) => d.contributionCount),
    );
    const dailyContributions: number[] = [];
    for (let w = 0; w < 52; w++) {
      const week = rawWeeks[w];
      for (let d = 0; d < 7; d++) {
        dailyContributions.push(
          week?.contributionDays[d]?.contributionCount ?? 0,
        );
      }
    }

    const recent12Weeks = rawWeeks
      .slice(-12)
      .map((w) =>
        w.contributionDays.reduce((s, d) => s + d.contributionCount, 0),
      );

    const commitsYear =
      user.contributionsCollection.contributionCalendar.totalContributions;
    const currentStreak = computeCurrentStreak(orderedActualDays);
    const mergedPRs = user.pullRequests.totalCount;

    // Derive honest progression level from real engineering activity
    const xpTotal = commitsYear + mergedPRs * 25 + totalStars * 10;
    const level = Math.min(99, Math.max(1, Math.floor(xpTotal / 25) + 1));
    const xpPercent = Math.min(
      99,
      Math.max(8, Math.round(((xpTotal % 25) / 25) * 100)),
    );

    // Find latest real commit headline (skipping auto profile-sync commits or empty repos)
    const activeRepo =
      repos.find(
        (r) =>
          r.name.toLowerCase() !== username.toLowerCase() &&
          Boolean(r.defaultBranchRef?.target?.history?.nodes[0]),
      ) ??
      repos.find((r) => Boolean(r.defaultBranchRef?.target?.history?.nodes[0]));
    const headCommit = activeRepo?.defaultBranchRef?.target?.history?.nodes[0];
    const latestCommit =
      activeRepo && headCommit
        ? {
            repo: activeRepo.nameWithOwner,
            message: headCommit.messageHeadline,
            when: formatRelativeTime(headCommit.committedDate),
          }
        : fallback.latestCommit;

    return {
      mode: "live",
      commitsYear,
      currentStreak,
      totalStars,
      mergedPRs,
      publicRepos: user.repositories.totalCount,
      level,
      xpPercent,
      latestCommit,
      weeklyActivity:
        recent12Weeks.length === 12 ? recent12Weeks : fallback.weeklyActivity,
      dailyContributions,
      languages,
      repoStats,
      updatedAtIso: new Date().toISOString(),
    };
  } catch {
    return fallback;
  }
}
