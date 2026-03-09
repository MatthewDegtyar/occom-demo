"use client";

import { Badge } from "@/components/ui/badge";

function scoreToGrade(score: number): string {
  if (score >= 0.9) return "A";
  if (score >= 0.8) return "B";
  if (score >= 0.7) return "C";
  if (score >= 0.6) return "D";
  return "F";
}

const gradeVariants: Record<string, "grade-a" | "grade-b" | "grade-c" | "grade-d" | "grade-f"> = {
  A: "grade-a",
  B: "grade-b",
  C: "grade-c",
  D: "grade-d",
  F: "grade-f",
};

export function ReliabilityBadge({ score }: { score: number | null }) {
  if (score == null) return <Badge variant="outline">&mdash;</Badge>;

  const grade = scoreToGrade(score);
  return <Badge variant={gradeVariants[grade]}>{grade}</Badge>;
}

export function GradeBadge({ grade }: { grade: string }) {
  const variant = gradeVariants[grade] ?? "outline";
  return <Badge variant={variant}>{grade}</Badge>;
}
