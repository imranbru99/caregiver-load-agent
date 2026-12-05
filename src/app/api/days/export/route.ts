import { NextResponse } from "next/server";
import { canViewDay } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { isoDate, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { isHeavyDay, shiftLabel } from "@/lib/load";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const where: { userId?: string } = {};
  if (scope === "all") {
    if (!can(user, "export.days") && !can(user, "days.read.all")) {
      return new NextResponse("Not allowed", { status: 403 });
    }
  } else {
    where.userId = user.id;
  }
  const rows = await prisma.loadDay.findMany({
    where,
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ loggedOn: "desc" }, { createdAt: "desc" }],
  });
  const visible = rows.filter((row) => canViewDay(user, row.userId));
  const csv = toCsv([
    ["date", "score", "task_count", "shift", "shift_label", "heavy_day", "note", "week_start", "person", "email"],
    ...visible.map((row) => [
      isoDate(row.loggedOn),
      row.score,
      row.taskCount,
      row.shift,
      shiftLabel(row.shift),
      isHeavyDay(row.score) ? "yes" : "no",
      row.note,
      isoDate(weekStartOf(row.loggedOn)),
      row.user.name,
      row.user.email,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="load-line-days.csv"',
    },
  });
}
