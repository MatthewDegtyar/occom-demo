"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
import { API_BASE_URL as API } from "@/lib/config";

const PRESETS = [
  { label: "Broad", value: 0.2 },
  { label: "Balanced", value: 0.35 },
  { label: "Precise", value: 0.55 },
] as const;

export default function Page() {
  const router = useRouter();

  const [marketQuery, setMarketQuery] = useState("");
  const [marketS, setMarketS] = useState(0.35);

  const [profQuery, setProfQuery] = useState("");
  const [profS, setProfS] = useState(0.35);

  const [stats, setStats] = useState<{
    colleges: number;
    courses: number;
    professors: number;
  } | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [cRes, coRes, pRes] = await Promise.all([
          fetch(`${API}/colleges?limit=1&offset=0`),
          fetch(`${API}/courses?limit=1&offset=0`),
          fetch(`${API}/professors?limit=1&offset=0`),
        ]);
        // Use the response headers or just fetch counts endpoint if available
        // For now, fetch small sets and use total from stats endpoint if available
        const statsRes = await fetch(`${API}/stats`).catch(() => null);
        if (statsRes && statsRes.ok) {
          const data = await statsRes.json();
          setStats({
            colleges: data.colleges ?? 0,
            courses: data.courses ?? 0,
            professors: data.professors ?? 0,
          });
        }
      } catch {
        // Stats are optional — landing page works without them
      }
    }
    fetchStats();
  }, []);

  function handleMarketSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!marketQuery.trim()) return;
    router.push(`/market/search/${encodeURIComponent(marketQuery)}?s=${marketS}`);
  }

  function handleProfSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profQuery.trim()) return;
    router.push(
      `/professors/search/${encodeURIComponent(profQuery)}?s=${profS}`
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 pt-16">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold tracking-tight">OCCOM</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Higher ed market intelligence
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 w-full max-w-4xl">
        {/* Market Search Card */}
        <form onSubmit={handleMarketSubmit} className="flex-1">
          <Card>
            <CardHeader>
              <CardTitle>Market Search</CardTitle>
              <CardDescription>
                Find courses and textbooks by topic
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="text"
                value={marketQuery}
                onChange={(e) => setMarketQuery(e.target.value)}
                placeholder="e.g., Introduction to Psychology, Risk Analysis, Human Behavior"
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
                      variant={marketS === p.value ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => setMarketS(p.value)}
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
                Search Courses
              </Button>
            </CardFooter>
          </Card>
        </form>

        {/* Professor Search Card */}
        <form onSubmit={handleProfSubmit} className="flex-1">
          <Card>
            <CardHeader>
              <CardTitle>Professor Search</CardTitle>
              <CardDescription>
                Find professors by expertise
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="text"
                value={profQuery}
                onChange={(e) => setProfQuery(e.target.value)}
                placeholder="e.g., Machine Learning, Organic Chemistry, Critical Theory"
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
                      variant={profS === p.value ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => setProfS(p.value)}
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
                Search Professors
              </Button>
            </CardFooter>
          </Card>
        </form>
      </div>

      {/* Stats Bar */}
      {stats && (
        <div className="mt-10 flex items-center gap-6 text-sm text-muted-foreground">
          <span>
            <strong className="text-foreground tabular-nums">
              {stats.colleges.toLocaleString()}
            </strong>{" "}
            colleges
          </span>
          <Separator orientation="vertical" className="h-4" />
          <span>
            <strong className="text-foreground tabular-nums">
              {stats.courses.toLocaleString()}
            </strong>{" "}
            courses
          </span>
          <Separator orientation="vertical" className="h-4" />
          <span>
            <strong className="text-foreground tabular-nums">
              {stats.professors.toLocaleString()}
            </strong>{" "}
            professors
          </span>
        </div>
      )}
    </div>
  );
}
