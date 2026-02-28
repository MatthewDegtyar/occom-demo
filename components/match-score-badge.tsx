"use client";

import { Badge } from "@/components/ui/badge";

export function MatchScoreBadge({ score }: { score: number | null }) {
  if (score == null) return <Badge variant="outline">N/A</Badge>;

  const pct = Math.round(score * 100);
  if (score >= 0.82) {
    return <Badge className="bg-green-600 text-white">{pct}%</Badge>;
  }
  if (score >= 0.55) {
    return <Badge className="bg-yellow-500 text-black">{pct}%</Badge>;
  }
  return <Badge className="bg-red-500 text-white">{pct}%</Badge>;
}
