import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function weekEnabled() {
  return (await getSetting("weekEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, deskName] = await Promise.all([
    getSetting("companyName", "Load Line"),
    getSetting("supportEmail", "hello@loadline.test"),
    getSetting("deskName", "Care desk"),
  ]);
  return { companyName, supportEmail, deskName };
}
