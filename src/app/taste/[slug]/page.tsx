import { notFound } from "next/navigation";
import TastingFlow from "@/components/tasting/TastingFlow";
import { COFFEES, getCoffee } from "@/lib/coffees";

export function generateStaticParams() {
  return COFFEES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const coffee = getCoffee(slug);
  if (!coffee) return { title: "Tasting · Skylarking" };
  return {
    title: `Tasting ${coffee.name} · Skylarking`,
    description: `Record your tasting of ${coffee.name} — ${coffee.origin}.`,
  };
}

export default async function TastePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const coffee = getCoffee(slug);
  if (!coffee) notFound();
  return <TastingFlow coffee={coffee} />;
}
