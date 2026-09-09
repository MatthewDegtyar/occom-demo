"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Lock } from "lucide-react";
import { DEMO_QUERY, DEMO_QUERY_LABEL } from "@/lib/demo";

const PRESETS = [
  { label: "Broad", value: 1000 },
  { label: "Balanced", value: 500 },
  { label: "Precise", value: 150 },
] as const;

const PM_PRESETS = [
  { label: "Any", value: -1 },
  { label: "Good", value: 0.5 },
  { label: "Strong", value: 0.7 },
] as const;

type SearchCardProps = {
  title: string;
  description: string;
  buttonLabel?: string;
  showFacultyFilter?: boolean;
  onSubmit: (query: string, sensitivity: number, pm?: number) => void;
};

export function SearchCard({
  title,
  description,
  buttonLabel = "Search",
  showFacultyFilter = false,
  onSubmit,
}: SearchCardProps) {
  const [s, setS] = useState(500);
  const [pm, setPm] = useState(-1);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(DEMO_QUERY, s, showFacultyFilter ? pm : undefined);
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="min-w-[450px]">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Search term
            </span>
            <div
              className="flex items-center gap-2 w-full rounded-md border bg-muted/50 px-3 py-2 text-sm"
              title="This archived demo runs a single fixed query."
            >
              <Lock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span className="font-medium">{DEMO_QUERY_LABEL}</span>
            </div>
            <span className="text-xs text-muted-foreground">
              Fixed for this archived demo.
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Match sensitivity
            </span>
            <div className="flex gap-2">
              {PRESETS.map((p) => (
                <Button
                  key={p.label}
                  type="button"
                  variant={s === p.value ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setS(p.value)}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          </div>
          {showFacultyFilter && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Faculty data
              </span>
              <div className="flex gap-2">
                {PM_PRESETS.map((p) => (
                  <Button
                    key={p.label}
                    type="button"
                    variant={pm === p.value ? "default" : "outline"}
                    size="sm"
                    className="flex-1"
                    onClick={() => setPm(p.value)}
                  >
                    {p.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
        <Separator />
        <CardFooter>
          <Button type="submit" className="w-full">
            {buttonLabel}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
