export type RenderMode = "live" | "endgame";

export type SkillLevel = "core" | "building";

export interface SkillItem {
  name: string;
  level: SkillLevel;
}

export interface SkillGroup {
  group: string;
  items: SkillItem[];
}

export interface ProjectSlot {
  slot: string;
  id: string;
  title: string;
  subtitle: string;
  description: string;
  stack: string[];
  status: "LIVE" | "BUILDING" | "LOCKED";
  unlockCondition?: string;
  repoUrl: string;
  stars?: number;
  language?: string;
  lastSignal?: string;
}

export interface ProfileConfig {
  identity: {
    name: string;
    handle: string;
    role: string;
    tagline: string;
    location: string;
    status: string;
    currentQuest: string;
    githubUrl: string;
    linkedinUrl: string;
    instagramUrl: string;
    email: string;
    resumeUrl?: string;
    resumeLocked?: boolean;
    portfolioUrl?: string;
    portfolioLocked?: boolean;
  };
  stack: SkillGroup[];
  projects: Record<RenderMode, ProjectSlot[]>;
  quests: string[];
}

export interface LanguageShare {
  name: string;
  percent: number;
  color: string;
}

export interface RepoTelemetry {
  stars: number;
  language: string;
  lastSignal: string;
}

export interface TelemetrySnapshot {
  mode: RenderMode;
  commitsYear: number;
  currentStreak: number;
  totalStars: number;
  mergedPRs: number;
  publicRepos: number;
  level: number;
  xpPercent: number;
  latestCommit: {
    repo: string;
    message: string;
    when: string;
  };
  weeklyActivity: number[]; // 12 recent weeks for hero sparkline
  dailyContributions: number[]; // 364 days (52 weeks x 7 days, week-major)
  languages: LanguageShare[];
  repoStats?: Record<string, RepoTelemetry>;
  updatedAtIso: string;
}

export interface CompiledAsset {
  /** Relative path under the theme output dir, e.g. "assets/hero.svg" */
  path: string;
  content: string;
}

export interface CompiledTheme {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  supportsShapeshift: boolean;
  readme: string;
  assets: CompiledAsset[];
}

export interface ThemeCompiler {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  supportsShapeshift: boolean;
  compile: (
    config: ProfileConfig,
    telemetry: TelemetrySnapshot,
    mode: RenderMode,
  ) => CompiledTheme;
}
