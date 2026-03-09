"use client";

import { Badge } from "@/components/ui/badge";

export function MatchScoreBadge({ score }: { score: number | null }) {
  if (score == null) return <Badge variant="outline">N/A</Badge>;

  const pct = Math.round(score * 100);
  if (score >= 0.82) {
    return <Badge variant="score-high">{pct}%</Badge>;
  }
  if (score >= 0.55) {
    return <Badge variant="score-medium">{pct}%</Badge>;
  }
  return <Badge variant="score-low">{pct}%</Badge>;
}
