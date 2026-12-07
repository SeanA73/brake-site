import { notFound } from "next/navigation";
import { ctx } from "@/lib/page";

export default async function MissingPage({ params }: { params: Promise<{ lang: string; missing: string[] }> }) {
  await ctx(params);
  notFound();
}
