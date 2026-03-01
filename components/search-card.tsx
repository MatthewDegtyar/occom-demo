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
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const PRESETS = [
  { label: "Broad", value: 0.2 },
  { label: "Balanced", value: 0.35 },
  { label: "Precise", value: 0.55 },
] as const;

type SearchCardProps = {
  title: string;
  description: string;
  placeholder?: string;
  buttonLabel?: string;
  onSubmit: (query: string, sensitivity: number) => void;
};

export function SearchCard({
  title,
  description,
  placeholder = "e.g., Introduction to Psychology, Risk Analysis, Human Behavior",
  buttonLabel = "Search",
  onSubmit,
}: SearchCardProps) {
  const [value, setValue] = useState("");
  const [s, setS] = useState(0.35);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    onSubmit(value, s);
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="min-w-[450px]">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            className="w-full"
          />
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
