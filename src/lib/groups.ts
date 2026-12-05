import { isoDate, weekStartOf } from "@/lib/dates";
import { summarizeDays } from "@/lib/load";

export function groupByWeek<T extends { loggedOn: Date; score: number; taskCount: number; userId: string }>(days: T[]) {
  const map = new Map<string, { key: string; start: Date; userId: string; days: T[] }>();
  for (const day of days) {
    const start = weekStartOf(day.loggedOn);
    const key = `${day.userId}:${isoDate(start)}`;
    const bucket = map.get(key) ?? { key, start, userId: day.userId, days: [] };
    bucket.days.push(day);
    map.set(key, bucket);
  }
  return [...map.values()]
    .sort((a, b) => b.start.getTime() - a.start.getTime())
    .map((bucket) => ({ ...bucket, summary: summarizeDays(bucket.days)! }));
}
