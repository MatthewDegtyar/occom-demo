"use client";

import { Badge } from "@/components/ui/badge";

type Props = {
  score: number | null;
  isVerified?: boolean;
};

export function MatchConfidenceBadge({ score, isVerified }: Props) {
  if (isVerified) {
    return <Badge variant="score-high">Verified</Badge>;
  }
  if (score == null) {
    return <Badge variant="outline">Unknown</Badge>;
  }
  if (score >= 0.55) {
    return <Badge variant="score-medium">Strong Match</Badge>;
  }
  return <Badge variant="score-low">Possible Match</Badge>;
}
