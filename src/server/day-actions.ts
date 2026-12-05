"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditDay, canWriteDays, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { enqueueLoadWeek } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseDayForm } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refreshDays() {
  revalidatePath("/dashboard");
  revalidatePath("/days");
  revalidatePath("/weeks");
  revalidatePath("/heavy");
  revalidatePath("/ledger");
  revalidatePath("/calendar");
  revalidatePath("/admin");
  revalidatePath("/admin/days");
  revalidatePath("/admin/weeks");
  revalidatePath("/admin/jobs");
}

export async function saveDay(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteDays(actor)) redirect("/forbidden");
  const parsed = parseDayForm(formData);
  if (!parsed.ok) return parsed;
  const id = String(formData.get("id") || "");
  const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || ""));
  if (!ownerId) return { error: "Choose a person on this desk." };

  const surface = String(formData.get("surface") || "desk") === "admin" ? "admin" : "desk";

  if (id) {
    const existing = await prisma.loadDay.findUnique({ where: { id } });
    if (!existing) return { error: "That day is no longer on the desk." };
    if (!canEditDay(actor, existing.userId)) redirect("/forbidden");
    if (!canEditDay(actor, ownerId)) redirect("/forbidden");
    const clash = await prisma.loadDay.findFirst({
      where: { userId: ownerId, loggedOn: parsed.data.loggedOn, NOT: { id } },
    });
    if (clash) return { error: "That person already has a load line on that date. Edit it instead." };
    await prisma.loadDay.update({
      where: { id },
      data: { ...parsed.data, userId: ownerId },
    });
    await enqueueLoadWeek(ownerId, weekStartOf(parsed.data.loggedOn), actor.id);
    if (existing.userId !== ownerId || existing.loggedOn.getTime() !== parsed.data.loggedOn.getTime()) {
      await enqueueLoadWeek(existing.userId, weekStartOf(existing.loggedOn), actor.id);
    }
    await writeAudit(actor.id, "day.update", "LoadDay", id, `Updated the load line for ${ownerId}.`);
    refreshDays();
    redirect(surface === "admin" ? `/admin/days/${id}?saved=1` : `/days/${id}?saved=1`);
  }

  const clash = await prisma.loadDay.findFirst({
    where: { userId: ownerId, loggedOn: parsed.data.loggedOn },
  });
  if (clash) return { error: "That person already has a load line on that date. Edit it instead." };
  const created = await prisma.loadDay.create({
    data: { ...parsed.data, userId: ownerId },
  });
  await enqueueLoadWeek(ownerId, weekStartOf(parsed.data.loggedOn), actor.id);
  await writeAudit(actor.id, "day.create", "LoadDay", created.id, `Logged a load line for ${ownerId}.`);
  refreshDays();
  redirect(surface === "admin" ? `/admin/days/${created.id}?saved=1` : `/days/${created.id}?saved=1`);
}

export async function deleteDay(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const existing = await prisma.loadDay.findUnique({ where: { id } });
  if (!existing) redirect("/days");
  if (!canEditDay(actor, existing.userId)) redirect("/forbidden");
  if (formData.get("confirm") !== "on") {
    const surface = String(formData.get("surface") || "desk");
    redirect(surface === "admin" ? `/admin/days/${id}?error=confirm` : `/days/${id}?error=confirm`);
  }
  await prisma.loadDay.delete({ where: { id } });
  await enqueueLoadWeek(existing.userId, weekStartOf(existing.loggedOn), actor.id);
  await writeAudit(actor.id, "day.delete", "LoadDay", id, "Removed a load line and queued LOAD_WEEK.");
  refreshDays();
  const surface = String(formData.get("surface") || "desk");
  redirect(surface === "admin" ? "/admin/days?saved=1" : "/days?saved=1");
}
