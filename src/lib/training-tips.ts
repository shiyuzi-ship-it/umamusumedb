/** Training tip helpers derived only from on-page growth rates and aptitude grades. */

export type TipLocale = "en" | "ja";

export const STAT_KEYS = ["speed", "stamina", "power", "guts", "wisdom"] as const;
export const DISTANCE_KEYS = ["sprint", "mile", "medium", "long"] as const;
export const STRATEGY_KEYS = ["escape", "lead", "between", "chase"] as const;

export type StatKey = (typeof STAT_KEYS)[number];
export type DistanceKey = (typeof DISTANCE_KEYS)[number];
export type StrategyKey = (typeof STRATEGY_KEYS)[number];

const APTITUDE_SCORE: Record<string, number> = {
  S: 7,
  A: 6,
  B: 5,
  C: 4,
  D: 3,
  E: 2,
  F: 1,
  G: 0,
};

const LABELS: Record<TipLocale, Record<string, string>> = {
  en: {
    speed: "Speed",
    stamina: "Stamina",
    power: "Power",
    guts: "Guts",
    wisdom: "Wisdom",
    sprint: "Sprint",
    mile: "Mile",
    medium: "Medium",
    long: "Long",
    escape: "Front Runner",
    lead: "Pace Chaser",
    between: "Late Surger",
    chase: "End Closer",
  },
  ja: {
    speed: "スピード",
    stamina: "スタミナ",
    power: "パワー",
    guts: "根性",
    wisdom: "賢さ",
    sprint: "短距離",
    mile: "マイル",
    medium: "中距離",
    long: "長距離",
    escape: "逃げ",
    lead: "先行",
    between: "差し",
    chase: "追込",
  },
};

export function parsePercent(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const n = Number.parseFloat(value.replace(/%/g, "").trim());
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

export function aptitudeScore(grade: unknown): number {
  if (grade == null) return 0;
  return APTITUDE_SCORE[String(grade).trim().toUpperCase()] ?? 0;
}

export function formatList(labels: string[], locale: TipLocale = "en"): string {
  if (labels.length === 0) return "";
  if (labels.length === 1) return labels[0];
  if (locale === "ja") return labels.join("・");
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")}, and ${labels[labels.length - 1]}`;
}

export function compactList(labels: string[]): string {
  return labels.join(" / ");
}

export type LabeledScore = { key: string; label: string; score: number; display: string };

function pickTop<K extends string>(
  keys: readonly K[],
  scoreOf: (key: K) => number,
  displayOf: (key: K, score: number) => string,
  locale: TipLocale,
): LabeledScore[] {
  const scored = keys.map((key) => {
    const score = scoreOf(key);
    return { key, label: LABELS[locale][key], score, display: displayOf(key, score) };
  });
  const max = Math.max(0, ...scored.map((row) => row.score));
  if (max <= 0) return [];
  return scored.filter((row) => row.score === max);
}

export function topGrowthStats(
  growthRates: Record<string, unknown> | null | undefined,
  locale: TipLocale = "en",
): LabeledScore[] {
  return pickTop(
    STAT_KEYS,
    (key) => parsePercent(growthRates?.[key]),
    (key, score) => {
      const raw = growthRates?.[key];
      if (typeof raw === "string" && raw.trim()) return raw.trim();
      return `${score}%`;
    },
    locale,
  );
}

export function topDistances(
  aptitudes: Record<string, unknown> | null | undefined,
  locale: TipLocale = "en",
): LabeledScore[] {
  return pickTop(DISTANCE_KEYS, (key) => aptitudeScore(aptitudes?.[key]), (key) => String(aptitudes?.[key] ?? ""), locale);
}

export function topStrategies(
  aptitudes: Record<string, unknown> | null | undefined,
  locale: TipLocale = "en",
): LabeledScore[] {
  return pickTop(STRATEGY_KEYS, (key) => aptitudeScore(aptitudes?.[key]), (key) => String(aptitudes?.[key] ?? ""), locale);
}

/** Compact hero badge: top growth stat(s). Empty growth falls back to the English/Japanese Speed label. */
export function signatureStatLabel(
  growthRates: Record<string, unknown> | null | undefined,
  locale: TipLocale = "en",
): string {
  const top = topGrowthStats(growthRates, locale);
  if (!top.length) return LABELS[locale].speed;
  return compactList(top.map((row) => row.label));
}

export function bestDistanceLabel(
  aptitudes: Record<string, unknown> | null | undefined,
  locale: TipLocale = "en",
): string {
  const top = topDistances(aptitudes, locale);
  if (!top.length) return locale === "ja" ? LABELS.ja.mile : LABELS.en.mile;
  return compactList(top.map((row) => row.label));
}

export function preferredStrategyLabel(
  aptitudes: Record<string, unknown> | null | undefined,
  locale: TipLocale = "en",
): string {
  const top = topStrategies(aptitudes, locale);
  if (!top.length) return locale === "ja" ? LABELS.ja.between : LABELS.en.between;
  return compactList(top.map((row) => row.label));
}

export function growthFocusText(
  growthRates: Record<string, unknown> | null | undefined,
  locale: TipLocale = "en",
): string {
  const top = topGrowthStats(growthRates, locale);
  if (!top.length) return locale === "ja" ? "公開成長率に基づく重点育成先は未記載" : "No public growth-rate focus is listed";
  const names = formatList(top.map((row) => row.label), locale);
  const pct = top[0].display;
  if (locale === "ja") {
    return top.length === 1
      ? `${names}特化（成長率 ${pct}）`
      : `${names}特化（いずれも成長率 ${pct}）`;
  }
  return top.length === 1
    ? `${names} training (${pct} growth)`
    : `${names} training (each ${pct} growth)`;
}

export function aptitudeListText(
  rows: LabeledScore[],
  fallback: string,
  locale: TipLocale = "en",
): string {
  if (!rows.length) return fallback;
  const names = formatList(rows.map((row) => row.label), locale);
  const grade = rows[0].display;
  if (!grade) return names;
  return locale === "ja" ? `${names}（適性 ${grade}）` : `${names} (${grade})`;
}
