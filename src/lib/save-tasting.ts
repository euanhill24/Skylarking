"use client";

import { createClient } from "@/lib/supabase/client";
import type { Pick } from "@/data/flavor-wheel";

export interface TastingRecord {
  coffee_slug: string;
  brew_method: string;
  /** Picked descriptors with their stable wheel ids, for community aggregation. */
  descriptors: Pick[];
  /** Five CVA intensities keyed by axis (0–15). */
  intensities: Record<string, number>;
  /** Affective "impression of quality", 1–9. */
  impression: number;
  note: string;
}

export type SaveResult =
  | { ok: true; demo: false }
  | { ok: true; demo: true }
  | { ok: false; error: string };

/**
 * Persist a tasting to Supabase. When Supabase is not configured the call
 * short-circuits into "demo mode" and reports success without a network round
 * trip, so the flow stays fully usable on a credential-less preview deploy.
 */
export async function saveTasting(record: TastingRecord): Promise<SaveResult> {
  const supabase = createClient();
  if (!supabase) return { ok: true, demo: true };

  const { error } = await supabase.from("tastings").insert({
    coffee_slug: record.coffee_slug,
    brew_method: record.brew_method,
    descriptors: record.descriptors,
    intensities: record.intensities,
    impression: record.impression,
    note: record.note || null,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true, demo: false };
}
