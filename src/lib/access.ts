import { prisma } from "@/lib/db";
import { isShift } from "@/lib/load";
import { can } from "@/lib/permissions";
import type { Query, SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllDays(user: SessionUser) {
  return can(user, "days.read.all");
}

export function canWriteAll(user: SessionUser) {
  return can(user, "days.write.all");
}

export function canWriteDays(user: SessionUser) {
  return can(user, "days.write.own") || can(user, "days.write.all");
}

export function canReadDays(user: SessionUser) {
  return can(user, "days.read.own") || can(user, "days.read.all");
}

export type DayFilters = {
  minScore: number | null;
  shift: string;
  heavy: boolean;
  q: string;
};

export function readFilters(query: Query): DayFilters {
  const minRaw = typeof query.minScore === "string" ? Number(query.minScore) : NaN;
  const shift = typeof query.shift === "string" ? query.shift : "";
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 80) : "";
  return {
    minScore: Number.isInteger(minRaw) && minRaw >= 1 && minRaw <= 10 ? minRaw : null,
    shift: isShift(shift) ? shift : "",
    heavy: query.heavy === "1",
    q,
  };
}

export function dayWhere(user: SessionUser, filters?: DayFilters): Prisma.LoadDayWhereInput {
  const where: Prisma.LoadDayWhereInput = seesAllDays(user) ? {} : { userId: user.id };
  if (filters?.heavy) {
    where.score = { gte: Math.max(filters.minScore ?? 8, 8) };
  } else if (filters?.minScore) {
    where.score = { gte: filters.minScore };
  }
  if (filters?.shift) where.shift = filters.shift;
  if (filters?.q) {
    where.OR = [
      { note: { contains: filters.q } },
      { user: { name: { contains: filters.q } } },
      { user: { email: { contains: filters.q } } },
    ];
  }
  return where;
}

export function weekWhere(user: SessionUser): Prisma.WeekFileWhereInput {
  return seesAllDays(user) ? {} : { userId: user.id };
}

export function canEditDay(user: SessionUser, ownerId: string) {
  if (canWriteAll(user)) return true;
  return can(user, "days.write.own") && user.id === ownerId;
}

export function canViewDay(user: SessionUser, ownerId: string) {
  if (seesAllDays(user)) return true;
  return can(user, "days.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAll(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}
