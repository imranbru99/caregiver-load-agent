import { DayDetail } from "@/components/day-detail";
import type { Query } from "@/lib/types";

export const metadata = { title: "Load day" };

export default async function AdminDayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const { id } = await params;
  const query = await searchParams;
  return <DayDetail id={id} surface="admin" query={query} />;
}
