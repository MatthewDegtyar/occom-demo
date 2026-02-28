"use client";

import { Badge } from "@/components/ui/badge";

function scoreToGrade(score: number): string {
  if (score >= 0.9) return "A";
  if (score >= 0.8) return "B";
  if (score >= 0.7) return "C";
  if (score >= 0.6) return "D";
  return "F";
}

export function ReliabilityBadge({ score }: { score: number | null }) {
  if (score == null) return <Badge variant="outline">—</Badge>;

  const grade = scoreToGrade(score);
  const colors: Record<string, string> = {
    A: "bg-green-600 text-white",
    B: "bg-blue-500 text-white",
    C: "bg-yellow-500 text-black",
    D: "bg-orange-500 text-white",
    F: "bg-red-500 text-white",
  };

  return <Badge className={colors[grade]}>{grade}</Badge>;
}
