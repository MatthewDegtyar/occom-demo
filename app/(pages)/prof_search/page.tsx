"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Download } from "lucide-react";

type Department = {
  department_id: number;
  name: string;
  code: string;
};

type Professor = {
  professor_id: number;
  name: string;
  title?: string;
  bio?: string;
  emails?: string[];
  primary_email?: string | null;
  score: number;
  department?: Department | null;
};
import { API_BASE_URL as API} from "../../../lib/config";

export default function Page() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Professor[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch() {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setSelectedIds(new Set());

    try {
      const res = await fetch(
        `${API}/vector_search/professors`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            q: query,
            k: 10,
            s: 0.35,
          }),
        }
      );

      if (!res.ok) throw new Error("Search failed");

      const data = await res.json();
      setResults(data.results ?? []);
    } catch {
      setError("Something went wrong while searching.");
    } finally {
      setLoading(false);
    }
  }

  function toggleSelect(id: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function selectAll() {
    setSelectedIds(new Set(results.map((r) => r.professor_id)));
  }

  function deselectAll() {
    setSelectedIds(new Set());
  }

  function exportCSV() {
    const selected = results.filter((r) => selectedIds.has(r.professor_id));

    const header = [
      "professor_id",
      "name",
      "title",
      "primary_email",
      "all_emails",
      "department_name",
      "department_code",
      "bio",
      "score",
    ];

    const rows = selected.map((p) => [
      p.professor_id,
      p.name,
      p.title ?? "",
      p.primary_email ?? "",
      Array.isArray(p.emails) ? p.emails.join("; ") : "",
      p.department?.name ?? "",
      p.department?.code ?? "",
      p.bio ?? "",
      p.score.toFixed(4),
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "professors.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen w-full bg-background px-6 py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Search */}
        <div className="flex gap-2">
          <Input
            placeholder="Search professors by expertise, bio, or title…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {/* Selection toolbar */}
        {results.length > 0 && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={selectAll}>
              Select all
            </Button>
            <Button variant="outline" size="sm" onClick={deselectAll}>
              Deselect all
            </Button>
            <Button
              size="sm"
              onClick={exportCSV}
              disabled={selectedIds.size === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV ({selectedIds.size})
            </Button>
          </div>
        )}

        {/* Results */}
        <div className="space-y-4">
          {results.map((p) => {
            const checked = selectedIds.has(p.professor_id);

            return (
              <Card key={p.professor_id}>
                <CardHeader className="space-y-1">
                  <div className="flex flex-row items-start gap-3">
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleSelect(p.professor_id)}
                      className="mt-1"
                    />

                    <div className="flex-1">
                      <CardTitle className="flex items-center justify-between">
                        <a
                          className="hover:underline"
                          target="_blank"
                          href={`/professors/${p.professor_id}`}
                        >
                          {p.name}
                        </a>
                        <Badge variant="secondary">
                          {(p.score * 100).toFixed(1)}%
                        </Badge>
                      </CardTitle>

                      {p.title && <CardDescription>{p.title}</CardDescription>}

                      {p.department && (
                        <div className="flex gap-2 text-xs text-muted-foreground">
                          <span>{p.department.name}</span>
                          {p.department.code && (
                            <span>({p.department.code})</span>
                          )}
                        </div>
                      )}

                      {p.primary_email && (
                        <p className="text-sm text-primary">
                          {p.primary_email}
                        </p>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-2">
                  {p.bio && (
                    <p className="text-sm leading-relaxed text-muted-foreground line-clamp-4">
                      {p.bio}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {!loading && results.length === 0 && query && (
            <p className="text-sm text-muted-foreground">
              No professors matched your search.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
