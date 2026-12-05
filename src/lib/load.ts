export const SHARE_LINE = "Share this week with someone you trust or a clinician.";
export const BOUNDARY = "Load Line is not therapy and not a diagnosis.";
export const HEAVY_AVERAGE = 8;
export const HEAVY_DAY = 8;
export const TASK_MAX = 60;

export const SHIFTS = [
  { key: "dawn", label: "Dawn" },
  { key: "day", label: "Day" },
  { key: "evening", label: "Evening" },
  { key: "night", label: "Night" },
  { key: "split", label: "Split" },
] as const;

export type ShiftKey = (typeof SHIFTS)[number]["key"];

export function isShift(value: string): value is ShiftKey {
  return SHIFTS.some((item) => item.key === value);
}

export function shiftLabel(key: string) {
  return SHIFTS.find((item) => item.key === key)?.label ?? key;
}

export function toTenth(value: number) {
  return Math.round(value * 10) / 10;
}

export function summarizeDays(days: { score: number; taskCount: number }[]) {
  if (!days.length) return null;
  const scoreTotal = days.reduce((sum, day) => sum + day.score, 0);
  const taskTotal = days.reduce((sum, day) => sum + day.taskCount, 0);
  const average = toTenth(scoreTotal / days.length);
  return {
    scoreTotal,
    taskTotal,
    dayCount: days.length,
    average,
    share: average >= HEAVY_AVERAGE,
  };
}

export function weekDetail(input: {
  email: string;
  weekStart: string;
  average: number;
  dayCount: number;
  taskTotal: number;
  scoreTotal: number;
}) {
  const share = input.average >= HEAVY_AVERAGE ? ` ${SHARE_LINE}` : "";
  return `Week of ${input.weekStart} for ${input.email}: average load ${input.average.toFixed(1)} across ${input.dayCount} days (score total ${input.scoreTotal}), task total ${input.taskTotal}.${share} ${BOUNDARY}`;
}

export function isHeavyDay(score: number) {
  return score >= HEAVY_DAY;
}
