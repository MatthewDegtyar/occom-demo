"use client";

import { useSearchParams } from "next/navigation";
import { use, useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Loader2, Download, X, ChevronDown } from "lucide-react";
import { API_BASE_URL as API } from "@/lib/config";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { Coordinate } from "@/components/map";

const LeafletMap = dynamic(() => import("@/components/map"), { ssr: false });

const PRESETS = [
  { label: "Broad", value: 300 },
  { label: "Balanced", value: 150 },
  { label: "Precise", value: 50 },
] as const;

export default function ProfessorSearchResults({
  params,
}: {
  params: Promise<{ query: string }>;
}) {
  const searchParams = useSearchParams();
  const _s = parseFloat(searchParams.get("s") || "150");

  const { query } = use(params);

  const [results, setResults] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCollegeId, setSelectedCollegeId] = useState<number | null>(
    null
  );
  const [open, setOpen] = useState(false);

  const [value, setValue] = useState(query?.replace(/%20/g, " ") || "");
  const [s, setS] = useState(_s);

  const router = useRouter();

  const [searchS, setSearchS] = useState(_s);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    setSearchS(s);
    router.push(`/professors/search/${encodeURIComponent(value)}?s=${s}`);
  }

  useEffect(() => {
    async function fetchResults() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API}/vector_search/professors`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q: query, k: searchS, s: searchS }),
        });
        if (!res.ok) throw new Error("Search failed");
        const data = await res.json();
        setResults(data.results ?? []);
      } catch {
        setError("Failed to fetch results.");
      } finally {
        setLoading(false);
      }
    }
    fetchResults();
  }, [query, searchS]);

  // Extract unique colleges
  const colleges = useMemo(() => {
    const map = new Map<number, any>();
    results.forEach(
      (r) => r.college && map.set(r.college.college_id, r.college)
    );
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [results]);

  const filteredResults = useMemo(() => {
    if (selectedCollegeId === null) return results;
    return results.filter((r) => r.college?.college_id === selectedCollegeId);
  }, [results, selectedCollegeId]);

  // Build map coords from college data
  const mapCoords: Coordinate[] = useMemo(() => {
    const collegeMap = new Map<
      number,
      { lat: number; lng: number; label: string; count: number; college_id: number }
    >();
    results.forEach((r) => {
      if (r.college?.latitude && r.college?.longitude) {
        const existing = collegeMap.get(r.college.college_id);
        if (existing) {
          existing.count += 1;
        } else {
          collegeMap.set(r.college.college_id, {
            lat: r.college.latitude,
            lng: r.college.longitude,
            label: `${r.college.name} (${r.college.city || ""}, ${r.college.state || ""})`,
            count: 1,
            college_id: r.college.college_id,
          });
        }
      }
    });
    return Array.from(collegeMap.values()).map((c) => ({
      lat: c.lat,
      lng: c.lng,
      label: c.label,
      number_students: c.count,
      college_id: c.college_id,
    }));
  }, [results]);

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
      .map((r) =>
        r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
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

  const uniqueCollegeCount = colleges.length;

  return (
    <div className="min-h-screen w-full px-6 py-10">
      {/* Search Form — always visible at top */}
      <form
        className="flex flex-row items-end gap-4 bg-white p-4 rounded-2xl shadow-sm mb-6 max-w-4xl"
        onSubmit={handleSubmit}
      >
        <Input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g., Machine Learning, Organic Chemistry, Critical Theory"
          className="min-w-[300px] flex-1"
        />
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
            Sensitivity
          </span>
          {PRESETS.map((p) => (
            <Button
              key={p.label}
              type="button"
              variant={s === p.value ? "default" : "outline"}
              size="sm"
              onClick={() => setS(p.value)}
            >
              {p.label}
            </Button>
          ))}
        </div>
        <Button type="submit" className="min-w-[100px]">
          Search
        </Button>
      </form>

      {loading && <Loader2 className="animate-spin h-6 w-6 mx-auto" />}
      {error && <p className="text-destructive">{error}</p>}

      {!loading && results.length === 0 && !error && (
        <p className="text-center text-muted-foreground mt-10">
          No results found. Try broadening your search or lowering the match
          threshold.
        </p>
      )}

      {!loading && results.length > 0 && (
        <>
          {/* Summary */}
          <p className="text-sm text-muted-foreground mb-4">
            Found <strong className="text-foreground">{results.length}</strong>{" "}
            professors across{" "}
            <strong className="text-foreground">{uniqueCollegeCount}</strong>{" "}
            colleges
          </p>

          {/* Map */}
          {mapCoords.length > 0 && (
            <div className="mb-6 rounded-xl overflow-hidden border">
              <LeafletMap coords={mapCoords} />
            </div>
          )}

          {/* Toolbar */}
          <div className="flex items-center gap-2 flex-wrap mb-4">
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  {selectedCollege ? (
                    <>
                      {selectedCollege.name}
                      {selectedCollege.code
                        ? ` (${selectedCollege.code})`
                        : ""}
                    </>
                  ) : (
                    <>
                      Filter by College{" "}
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
                          onSelect={() => {
                            setSelectedCollegeId(college.college_id);
                            setOpen(false);
                          }}
                        >
                          {college.name}
                          {college.code ? ` (${college.code})` : ""}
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
                <X className="h-4 w-4 mr-1" /> Clear filter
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
              <Download className="h-4 w-4 mr-2" /> Export CSV (
              {selectedIds.size})
            </Button>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">
                    <Checkbox
                      checked={filteredResults.every((r) =>
                        selectedIds.has(r.professor_id)
                      )}
                      onCheckedChange={(c) =>
                        c ? selectAll() : deselectAll()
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
                {filteredResults.map((p) => (
                  <TableRow key={p.professor_id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.has(p.professor_id)}
                        onCheckedChange={() => toggleSelect(p.professor_id)}
                      />
                    </TableCell>
                    <TableCell>
                      <Link
                        target="_blank"
                        className="hover:underline font-medium text-primary"
                        href={`/professors/${p.professor_id}`}
                      >
                        {p.name}
                      </Link>
                    </TableCell>
                    <TableCell className="font-medium">
                      {p.title ?? "-"}
                    </TableCell>
                    <TableCell>
                      {p.department ? (
                        <Link
                          href={`/departments/${p.department.department_id}`}
                          target="_blank"
                          className="text-primary hover:underline"
                        >
                          {p.department.name}{p.department.code ? ` (${p.department.code})` : ""}
                        </Link>
                      ) : "-"}
                    </TableCell>
                    <TableCell>
                      {p.school ? (
                        <Link
                          href={`/schools/${p.school.school_id}`}
                          target="_blank"
                          className="text-primary hover:underline"
                        >
                          {p.school.name}{p.school.code ? ` (${p.school.code})` : ""}
                        </Link>
                      ) : "-"}
                    </TableCell>
                    <TableCell>
                      {p.college ? (
                        <Link
                          className="hover:underline"
                          target="_blank"
                          href={`/colleges/${p.college.college_id}`}
                        >
                          {p.college.name}
                          {p.college.code ? ` (${p.college.code})` : ""}
                        </Link>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>{p.primary_email ?? "-"}</TableCell>
                    <TableCell>{(p.score * 100).toFixed(1)}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}
