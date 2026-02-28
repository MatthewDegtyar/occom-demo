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
import { Label } from "@radix-ui/react-dropdown-menu";
import { useRouter } from "next/navigation";

export default function ProfessorSearchResults({
  params,
}: {
  params: Promise<{ query: string }>;
}) {
  const searchParams = useSearchParams();
  const _s = parseFloat(searchParams.get("s") || "0.35");

  // Unwrap the params Promise
  const { query } = use(params);

  const [results, setResults] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCollegeId, setSelectedCollegeId] = useState<number | null>(
    null
  );
  const [open, setOpen] = useState(false);

  const [value, setValue] = useState(query || "");
  const [s, setS] = useState(_s);

  const router = useRouter();

  const [searchS, setSearchS] = useState(_s);
  
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    setSearchS(s);
    router.push(`/professors/search/${value}?s=${s}`);
  }
  
  useEffect(() => {
    async function fetchResults() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API}/vector_search/professors`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q: query, k: 50, s: searchS }),
        });
        if (!res.ok) throw new Error("Search failed");
        const data = await res.json();
  
        console.log(data);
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
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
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
      {loading && <Loader2 className="animate-spin h-6 w-6 mx-auto" />}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && results.length === 0 && !error && (
        <p className="text-center text-muted-foreground mt-10">
          No results found. The search index may still be building — try again in a few minutes.
        </p>
      )}

      {!loading && results.length > 0 && (
        <>

          <form className="max-w-[500px]" onSubmit={handleSubmit}>
            <Input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Search…"
              className="px-4 w-full py-2 bg-neutral-100 border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-black/20 text-sm"
            />

            <div className="flex flex-col mt-6">
              <Label className="text-xs font-medium text-neutral-600">
                Match Percentage
              </Label>

              <div className="flex items-center gap-3">
                <Input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={s}
                  onChange={(e) => setS(parseFloat(e.target.value))}
                  className="w-full"
                />

                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={Math.round(s * 100)}
                    onChange={(e) => {
                      const percent = parseFloat(e.target.value) || 0;
                      setS(Math.min(1, Math.max(0, percent / 100)));
                    }}
                    className="w-20 px-2 py-1 pr-6 rounded-md border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-black/20"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-neutral-500">
                    %
                  </span>
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full mt-2">
              Search
            </Button>
          </form>

          <div className="flex items-center gap-2 flex-wrap mb-4 mt-4">
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  {selectedCollege ? (
                    <>
                      {selectedCollege.name}
                      {selectedCollege.code ? ` (${selectedCollege.code})` : ""}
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Checkbox
                    checked={filteredResults.every((r) =>
                      selectedIds.has(r.professor_id)
                    )}
                    onCheckedChange={(c) => (c ? selectAll() : deselectAll())}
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
                    <a
                      target="_blank"
                      className="hover:underline"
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
              ))}
            </TableBody>
          </Table>
        </>
      )}
    </div>
  );
}
