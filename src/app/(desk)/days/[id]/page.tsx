import { DayDetail } from "@/components/day-detail";
import type { Query } from "@/lib/types";

export const metadata = { title: "Load day" };

export default async function DayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const { id } = await params;
  const query = await searchParams;
  return <DayDetail id={id} surface="desk" query={query} />;
}
