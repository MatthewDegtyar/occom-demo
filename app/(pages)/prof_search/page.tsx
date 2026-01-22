"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Download, X, ChevronDown } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

type Department = {
  department_id: number;
  name: string;
  code: string;
};

type School = {
  school_id: number;
  name: string;
  code: string;
};

type College = {
  college_id: number;
  name: string;
  code?: string;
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
  school?: School | null;
  college?: College | null;
};

import { API_BASE_URL as API } from "@/lib/config";

export default function Page() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Professor[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCollegeId, setSelectedCollegeId] = useState<number | null>(
    null
  );
  const [open, setOpen] = useState(false);

  // Extract unique colleges from results
  const colleges = useMemo(() => {
    const collegeMap = new Map<number, College>();
    results.forEach((p) => {
      if (p.college) {
        collegeMap.set(p.college.college_id, p.college);
      }
    });
    return Array.from(collegeMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [results]);

  // Filter results based on selected college
  const filteredResults = useMemo(() => {
    if (selectedCollegeId === null) return results;
    return results.filter((p) => p.college?.college_id === selectedCollegeId);
  }, [results, selectedCollegeId]);

  async function handleSearch() {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setSelectedIds(new Set());
    setSelectedCollegeId(null);

    try {
      const res = await fetch(`${API}/vector_search/professors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: query,
          k: 10,
          s: 0.35,
        }),
      });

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
    setSelectedIds(new Set(filteredResults.map((r) => r.professor_id)));
  }

  function deselectAll() {
    setSelectedIds(new Set());
  }

  function exportCSV() {
    const selected = filteredResults.filter((r) =>
      selectedIds.has(r.professor_id)
    );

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

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "professors.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const selectedCollege = colleges.find(
    (c) => c.college_id === selectedCollegeId
  );

  return (
    <div className="min-h-screen w-full px-6 py-10">
      <div className="mx-auto space-y-6">
        {/* Search */}
        <div className="flex gap-2">
          <Input
            placeholder="Search professors by expertise, bio, or title…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="flex-1"
          />
          <Button onClick={handleSearch} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {/* Filter and Selection toolbar */}
        {results.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {/* College Filter */}
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  {selectedCollege ? (
                    <>
                      {selectedCollege.name}
                      {selectedCollege.code && ` (${selectedCollege.code})`}
                    </>
                  ) : (
                    <>
                      Filter by College
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search colleges..." />
                  <CommandList>
                    <CommandEmpty>No colleges found.</CommandEmpty>
                    <CommandGroup>
                      {colleges.map((college) => (
                        <CommandItem
                          key={college.college_id}
                          value={`${college.name} ${college.code || ""}`}
                          onSelect={() => {
                            setSelectedCollegeId(college.college_id);
                            setOpen(false);
                          }}
                        >
                          {college.name}
                          {college.code && ` (${college.code})`}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

            {selectedCollegeId !== null && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedCollegeId(null)}
              >
                <X className="h-4 w-4 mr-1" />
                Clear filter
              </Button>
            )}

            <div className="flex-1" />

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

        {/* Results count */}
        {results.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Showing {filteredResults.length} of {results.length} results
          </p>
        )}

        {/* Results Table */}
        {filteredResults.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Checkbox
                    checked={
                      filteredResults.length > 0 &&
                      filteredResults.every((r) =>
                        selectedIds.has(r.professor_id)
                      )
                    }
                    onCheckedChange={(checked) =>
                      checked ? selectAll() : deselectAll()
                    }
                  />
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>School</TableHead>
                <TableHead>College</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Score</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredResults.map((p) => {
                const checked = selectedIds.has(p.professor_id);
                return (
                  <TableRow key={p.professor_id}>
                    <TableCell>
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleSelect(p.professor_id)}
                      />
                    </TableCell>

                    <TableCell>
                      <a
                        className="hover:underline"
                        target="_blank"
                        href={`/professors/${p.professor_id}`}
                      >
                        {p.name}
                      </a>
                    </TableCell>

                    <TableCell>{p.title ?? "-"}</TableCell>

                    <TableCell>
                      {p.department
                        ? `${p.department.name}${
                            p.department.code ? ` (${p.department.code})` : ""
                          }`
                        : "-"}
                    </TableCell>

                    <TableCell>
                      {p.school
                        ? `${p.school.name}${
                            p.school.code ? ` (${p.school.code})` : ""
                          }`
                        : "-"}
                    </TableCell>

                    <TableCell>
                      {p.college ? (
                        <a
                          className="hover:underline"
                          target="_blank"
                          href={`/colleges/${p.college.college_id}`}
                        >
                          {p.college.name}
                          {p.college.code ? ` (${p.college.code})` : ""}
                        </a>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>{p.primary_email ?? "-"}</TableCell>
                    <TableCell>{(p.score * 100).toFixed(1)}%</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
