"use client";

import React, { use, useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import type { Coordinate } from "@/components/map";

const Map = dynamic(() => import("@/components/map"), { ssr: false });
const Bar = dynamic(
  () => import("react-chartjs-2").then((mod) => mod.Bar),
  { ssr: false }
);
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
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
import { spawnContextMenu } from "@/components/gen-context-menu";
import { MatchScoreBadge } from "@/components/match-score-badge";
import { Download, ChevronDown, X, GraduationCap, BookOpen, Layers, Library, Lock } from "lucide-react";
import Link from "next/link";

import { API_BASE_URL as API } from "@/lib/config";
import { DEMO_QUERY, DEMO_QUERY_LABEL, DEMO_SENSITIVITY, isDemoQuery } from "@/lib/demo";

const COLLEGE_COLORS = [
  "#4E79A7", "#F28E2B", "#E15759", "#76B7B2", "#59A14F", "#EDC948",
  "#B07AA1", "#FF9DA7", "#9C755F", "#BAB0AC", "#6A9FD0", "#D4A373",
];

function getCollegeColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  }
  return COLLEGE_COLORS[Math.abs(hash) % COLLEGE_COLORS.length];
}

if (typeof window !== "undefined") {
  import("chart.js").then(({ Chart, CategoryScale, LinearScale, BarElement, Tooltip, Legend }) => {
    Chart.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);
  });
}

const PRESETS = [
  { label: "Broad", value: 1000 },
  { label: "Balanced", value: 500 },
  { label: "Precise", value: 150 },
] as const;

const PM_PRESETS = [
  { label: "Off", value: -1 },
  { label: "Possible+", value: 0 },
  { label: "Strong+", value: 0.55 },
  { label: "Verified", value: 1.0 },
] as const;

export default function Page({
  params,
}: {
  params: Promise<{ query: string }>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { query: initialQuery } = use(params);
  const initialSensitivity = parseFloat(searchParams.get("s") || "500");
  const initialPm = parseFloat(searchParams.get("pm") || "-1");

  const decodedQuery = DEMO_QUERY;
  const [value, setValue] = useState(decodedQuery);

  const [s, setS] = useState(initialSensitivity);
  const [pm, setPm] = useState(initialPm);

  const [query, setQuery] = useState(decodedQuery);
  const [searchSensitivity, setSearchSensitivity] =
    useState(initialSensitivity);
  const [searchPm, setSearchPm] = useState(initialPm);

  const [results, setResults] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [coords, setCoords] = useState<
    (Coordinate & { number_students?: number; college_id?: number })[]
  >([]);

  type Textbook = {
    isbn_13?: string;
    isbn_10?: string;
    asin?: string;
    title: string;
    edition?: string | null;
    publisher?: string;
    contributors?: string[];
    publication_year?: number;
    print_length?: number;
    list_price?: number | null;
    url?: string;
  };

  const [sortByUsage, setSortByUsage] = useState<"asc" | "desc">("desc");

  const isDisplayableTextbook = (tb: Textbook): boolean => {
    const title = (tb.title || "").trim();
    if (!title || title.length <= 3) return false;
    if (/^(Unknown|ISBN|eText)$/i.test(title)) return false;
    if (/^\d+\.\d+/.test(title)) return false;
    if (/^[-•▪◦►▸‣⁃·–—]/.test(title)) return false;
    if (/^[\(\)\[\].,;:!?\s]+$/.test(title)) return false;
    if (!tb.publisher && !tb.contributors?.length && !tb.publication_year) return false;
    return true;
  };

  const allTextbooks: Textbook[] = results.flatMap((r) => r.textbooks || []).filter(isDisplayableTextbook);

  const dedupedTextbooks: (Textbook & { count: number })[] = Object.values(
    allTextbooks.reduce((acc, tb) => {
      const key = tb.isbn_13 || tb.asin || tb.title;
      if (!acc[key]) {
        acc[key] = { ...tb, count: 0 };
      }
      acc[key].count += 1;
      return acc;
    }, {} as Record<string, Textbook & { count: number }>)
  );

  const sortedTextbooks = [...dedupedTextbooks].sort((a, b) =>
    sortByUsage === "desc" ? b.count - a.count : a.count - b.count
  );

  const [publisherFilter, setPublisherFilter] = useState<string>("all");
  const [publisherOpen, setPublisherOpen] = useState(false);

  const publishers = Array.from(
    new Set(dedupedTextbooks.map((tb) => tb.publisher).filter(Boolean))
  ).sort() as string[];

  const visibleTextbooks = sortedTextbooks.filter((tb) =>
    publisherFilter === "all" ? true : tb.publisher === publisherFilter
  );

  const [buildingMsg, setBuildingMsg] = useState<string | null>(null);
  const [similarTo, setSimilarTo] = useState<{ id: number; title: string } | null>(null);

  const search = async (q: string, sens: number, profMatch: number = -1) => {
    try {
      if (!q.trim()) return;
      setLoading(true);
      setBuildingMsg(null);

      const res = await fetch(`${API}/vector_search/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q, k: sens, s: sens, pm: profMatch }),
      });

      const data = await res.json();

      if (data.building) {
        setBuildingMsg(
          data.message ||
            "Search index is being built. Please try again in a few minutes."
        );
      }

      setResults(data.results || []);
      setValue(q.replace(/%20/g, " "));
      setSummary(data.summary || null);

      if (data.results?.length && data.summary?.colleges) {
        const collegeMap = data.summary.colleges;
        const newCoords = Object.entries(collegeMap)
          .filter(([, c]: [string, any]) => c.latitude && c.longitude)
          .map(([id, c]: [string, any]) => ({
            lat: c.latitude,
            lng: c.longitude,
            label: `${c.name || ""} (${c.city || ""}, ${c.state || ""})`,
            number_students: c.section_count || 0,
            college_id: parseInt(id),
          }));
        setCoords(newCoords);
      } else {
        setCoords([]);
      }

      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const searchSimilar = async (course: any) => {
    setLoading(true);
    setSimilarTo({ id: course.course_id, title: course.course_title || course.course_code });
    setBuildingMsg(null);
    try {
      const res = await fetch(`${API}/vector_search/similar/${course.course_id}?s=${s}&pm=${pm}`);
      const data = await res.json();
      if (data.building) {
        setBuildingMsg(data.message || "Search index is being built. Please try again in a few minutes.");
      }
      setResults(data.results || []);
      setSummary(data.summary || null);
      if (data.results?.length && data.summary?.colleges) {
        const collegeMap = data.summary.colleges;
        const newCoords = Object.entries(collegeMap)
          .filter(([, c]: [string, any]) => c.latitude && c.longitude)
          .map(([id, c]: [string, any]) => ({
            lat: c.latitude,
            lng: c.longitude,
            label: `${c.name || ""} (${c.city || ""}, ${c.state || ""})`,
            number_students: c.section_count || 0,
            college_id: parseInt(id),
          }));
        setCoords(newCoords);
      } else {
        setCoords([]);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setSimilarTo(null);
    setQuery(DEMO_QUERY);
    setSearchSensitivity(s);
    setSearchPm(pm);
    const pmParam = pm >= 0 ? `&pm=${pm}` : "";
    router.replace(
      `/market/search/${encodeURIComponent(DEMO_QUERY)}?s=${s}${pmParam}`
    );
  };

  // Any other query in the URL is rewritten to the one the demo serves.
  useEffect(() => {
    if (!isDemoQuery(initialQuery)) {
      router.replace(
        `/market/search/${encodeURIComponent(DEMO_QUERY)}?s=${DEMO_SENSITIVITY}`
      );
    }
  }, [initialQuery, router]);

  useEffect(() => {
    search(query, searchSensitivity, searchPm);
  }, [query, searchSensitivity, searchPm]);

  let chartData = null;
  if (summary && summary.colleges) {
    const labels = Object.values(summary.colleges).map((c: any) => c.name);
    const counts = Object.values(summary.colleges).map(
      (c: any) => c.section_count
    );
    chartData = {
      labels,
      datasets: [
        {
          label: "Course Sections",
          data: counts,
          backgroundColor: "rgba(0,0,0,0.8)",
        },
      ],
    };
  }

  const publisherChart =
    summary?.publisher_counts &&
    Object.keys(summary.publisher_counts).length > 0
      ? (() => {
          const sorted = Object.entries(summary.publisher_counts).sort(
            ([, a], [, b]) => (b as number) - (a as number)
          );
          return {
            labels: sorted.map(([k]) => k),
            datasets: [
              {
                label: "Textbooks",
                data: sorted.map(([, v]) => v),
                backgroundColor: "rgba(30,30,30,0.8)",
              },
            ],
          };
        })()
      : null;

  const [expandedDescs, setExpandedDescs] = useState<Set<number>>(new Set());
  const [expandedTbs, setExpandedTbs] = useState<Set<number>>(new Set());

  const [collegeFilter, setCollegeFilter] = useState<string>("all");
  const [collegeOpen, setCollegeOpen] = useState(false);

  const visibleResults = results.filter((r) =>
    collegeFilter === "all" ? true : r.college?.name === collegeFilter
  );

  const colleges = useMemo(
    () =>
      Array.from(
        new Set(results.map((r) => r.college?.name).filter(Boolean))
      ).sort() as string[],
    [results]
  );

  const totalCourses = results.length;
  const totalColleges = summary?.college_count || 0;
  const totalSections = results.reduce(
    (sum: number, r: any) => sum + Math.max((r.sections || []).length, 1),
    0
  );
  const totalTextbooks = dedupedTextbooks.length;

  function exportTextbooksCSV() {
    const header = [
      "title",
      "edition",
      "author",
      "publisher",
      "year",
      "pages",
      "isbn_13",
      "courses_using",
    ];
    const rows = visibleTextbooks.map((tb) => [
      tb.title,
      tb.edition ?? "",
      tb.contributors?.join("; ") ?? "",
      tb.publisher ?? "",
      tb.publication_year ?? "",
      tb.print_length ?? "",
      tb.isbn_13 ?? "",
      tb.count,
    ]);
    downloadCSV([header, ...rows], "textbooks.csv");
  }

  function exportCoursesCSV() {
    const header = [
      "course_code",
      "course_title",
      "department",
      "college",
      "description",
      "relevance_score",
    ];
    const rows = visibleResults.map((r) => [
      r.course_code || "",
      r.course_title || "",
      r.department?.name || "",
      r.college?.name || "",
      r.description || "",
      (r.score * 100).toFixed(2) + "%",
    ]);
    downloadCSV([header, ...rows], "courses.csv");
  }

  function downloadCSV(data: any[][], filename: string) {
    const csv = data
      .map((r) =>
        r.map((v: any) => `"${String(v).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center">
        <Spinner className="size-[50px]" />
      </div>
    );
  }

  if (buildingMsg && results.length === 0) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center gap-4">
        <Spinner className="size-[40px]" />
        <p className="text-muted-foreground text-sm max-w-md text-center">
          {buildingMsg}
        </p>
      </div>
    );
  }

  return (
    <div className="p-5 w-full flex flex-col items-center min-h-[calc(100vh-50px)]">
      <div className="flex flex-col items-center gap-4 w-full">
        {/* Search Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-row items-end gap-4 bg-white p-4 rounded-2xl shadow-sm mb-2 w-full max-w-[1400px]"
        >
          <div className="flex flex-col gap-1 min-w-[300px] flex-1">
            <span className="text-xs font-medium text-muted-foreground">
              Search term
            </span>
            <div
              className="flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2 text-sm h-9"
              title="This archived demo runs a single fixed query."
            >
              <Lock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span className="font-medium">{DEMO_QUERY_LABEL}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
              Sensitivity
            </span>
            <div className="flex items-center gap-2">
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
          </div>
          <div className="w-px self-stretch bg-border mx-1" />
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
              Faculty Match
            </span>
            <div className="flex items-center gap-2">
              {PM_PRESETS.map((p) => (
                <Button
                  key={p.label}
                  type="button"
                  variant={pm === p.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPm(p.value)}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          </div>
          <Button type="submit" className="min-w-[100px]">
            Search
          </Button>
        </form>

        {/* Similar-to banner */}
        {similarTo && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 py-1.5 rounded-md w-full max-w-[1400px]">
            <span>Showing courses similar to: <strong>{similarTo.title}</strong></span>
            <button
              type="button"
              onClick={() => { setSimilarTo(null); search(value, s, pm); }}
              className="ml-auto hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-[1400px]">
            {[
              { icon: GraduationCap, label: "Colleges", value: totalColleges },
              { icon: BookOpen, label: "Courses", value: totalCourses },
              { icon: Layers, label: "Sections", value: totalSections },
              { icon: Library, label: "Textbooks", value: totalTextbooks },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-3 rounded-lg border bg-card p-3"
              >
                <div className="rounded-md bg-primary/10 p-2">
                  <stat.icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-semibold tabular-nums leading-tight">
                    {stat.value.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col w-full max-w-[1400px]">
          {summary && (
            <div className="w-full mt-2 mb-4 rounded-xl bg-card">
              <div className="mt-4">
                <Map coords={coords} />
              </div>
              {publisherChart && (
                <div className="max-w-2xl mx-auto mt-10 bg-white p-4 rounded-xl">
                  <h3 className="font-semibold mb-2">
                    Textbooks per Publisher
                  </h3>
                  <Bar data={publisherChart} />
                </div>
              )}
            </div>
          )}

          <Separator orientation="horizontal" className="mt-4 mb-4" />

          {/* Textbooks Section */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Textbooks</h2>
            {visibleTextbooks.length > 0 && (
              <Button variant="outline" size="sm" onClick={exportTextbooksCSV}>
                <Download className="h-4 w-4 mr-2" /> Export CSV
              </Button>
            )}
          </div>

          <div className="flex flex-wrap gap-4 mb-4 items-center p-1">
            {/* Sort */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Sort by usage</span>
              <div className="flex gap-1">
                <Button
                  variant={sortByUsage === "desc" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortByUsage("desc")}
                >
                  Most used
                </Button>
                <Button
                  variant={sortByUsage === "asc" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortByUsage("asc")}
                >
                  Least used
                </Button>
              </div>
            </div>

            {/* Publisher Filter */}
            <Popover open={publisherOpen} onOpenChange={setPublisherOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  {publisherFilter !== "all" ? (
                    <>{publisherFilter}</>
                  ) : (
                    <>
                      Filter by Publisher
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search publishers..." />
                  <CommandList>
                    <CommandEmpty>No publishers found.</CommandEmpty>
                    <CommandGroup>
                      {publishers.map((p) => (
                        <CommandItem
                          key={p}
                          onSelect={() => {
                            setPublisherFilter(p);
                            setPublisherOpen(false);
                          }}
                        >
                          {p}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

            {publisherFilter !== "all" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPublisherFilter("all")}
              >
                <X className="h-4 w-4 mr-1" /> Clear
              </Button>
            )}
          </div>

          {visibleTextbooks.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              No textbooks found. Try broadening your search or lowering the
              match threshold.
            </p>
          )}
          {visibleTextbooks.length > 0 && (
            <div className="rounded-md border">
              <Table className="table-fixed w-full">
                <colgroup>
                  <col className="w-[20%]" />
                  <col className="w-[8%]" />
                  <col className="w-[18%]" />
                  <col className="w-[14%]" />
                  <col className="w-[7%]" />
                  <col className="w-[6%]" />
                  <col className="w-[14%]" />
                  <col className="w-[13%]" />
                </colgroup>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Ed.</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Publisher</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead>Pages</TableHead>
                    <TableHead>ISBN-13</TableHead>
                    <TableHead>Courses Using</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {visibleTextbooks.map((tb) => (
                    <TableRow key={tb.isbn_13 || tb.asin || tb.title}>
                      <TableCell className="whitespace-normal break-words">
                        {tb.title}
                      </TableCell>
                      <TableCell className="whitespace-normal break-words overflow-hidden">
                        {tb.edition ?? "—"}
                      </TableCell>
                      <TableCell className="whitespace-normal break-words">
                        {tb.contributors?.join(", ") ?? "—"}
                      </TableCell>
                      <TableCell className="whitespace-normal break-words">
                        {tb.publisher}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{tb.publication_year ?? "—"}</TableCell>
                      <TableCell className="whitespace-nowrap">{tb.print_length ?? "—"}</TableCell>
                      <TableCell className="font-mono text-sm whitespace-nowrap">
                        {tb.isbn_13}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{tb.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <Separator orientation="horizontal" className="mt-6 mb-4" />

          {/* Courses Section */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              Courses{" "}
              <span className="text-sm font-normal text-muted-foreground">
                ({visibleResults.length})
              </span>
            </h2>
            {visibleResults.length > 0 && (
              <Button variant="outline" size="sm" onClick={exportCoursesCSV}>
                <Download className="h-4 w-4 mr-2" /> Export CSV
              </Button>
            )}
          </div>

          {/* College Filter */}
          <div className="flex items-center gap-2 mb-4">
            <Popover open={collegeOpen} onOpenChange={setCollegeOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  {collegeFilter !== "all" ? (
                    <>{collegeFilter}</>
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
                      {colleges.map((c) => (
                        <CommandItem
                          key={c}
                          onSelect={() => {
                            setCollegeFilter(c);
                            setCollegeOpen(false);
                          }}
                        >
                          {c}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

            {collegeFilter !== "all" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCollegeFilter("all")}
              >
                <X className="h-4 w-4 mr-1" /> Clear
              </Button>
            )}
          </div>

          <div className="p-1">
            <div className="w-full">
              {visibleResults.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No courses found. Try broadening your search or lowering the
                  match threshold.
                </p>
              )}

              {visibleResults.length > 0 && (
                <div className="rounded-md border">
                  <Table className="table-fixed w-full">
                    <colgroup>
                      <col className="w-[20%]" />
                      <col className="w-[14%]" />
                      <col className="w-[22%]" />
                      <col className="w-[12%]" />
                      <col className="w-[20%]" />
                      <col className="w-[12%]" />
                    </colgroup>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Course</TableHead>
                        <TableHead>College</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Faculty</TableHead>
                        <TableHead>Textbooks</TableHead>
                        <TableHead>Match</TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {visibleResults.map((r) => {
                        const descExpanded = expandedDescs.has(r.course_id);
                        const tbExpanded = expandedTbs.has(r.course_id);
                        const descLong = r.description && r.description.length > 120;
                        const hasTbs = r.textbooks && r.textbooks.filter(isDisplayableTextbook).length > 0;
                        const sections = r.sections || [];
                        const hasSections = sections.length > 0;
                        const profMap: Record<number, any> = {};
                        sections.forEach((sec: any) => {
                          if (sec.professor) profMap[sec.professor.professor_id] = sec.professor;
                        });
                        const uniqueProfs = Object.values(profMap);

                        return (
                        <React.Fragment key={r.course_id}>
                        <TableRow
                          className="cursor-pointer hover:bg-muted/50 align-top border-b-0"
                          onClick={() =>
                            window.open(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/courses/${r.course_id}`, "_blank")
                          }
                          onContextMenu={(e) => {
                            const _props = "hover:bg-accent/50 p-1";
                            spawnContextMenu(e, {
                              items: [
                                {
                                  element: (
                                    <div
                                      className={`${_props} rounded-sm flex items-center gap-2 whitespace-nowrap`}
                                    >
                                      <svg
                                        className="w-4 h-4 text-foreground"
                                        aria-hidden="true"
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="24"
                                        height="24"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          stroke="currentColor"
                                          strokeLinecap="round"
                                          strokeWidth="2"
                                          d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
                                        />
                                      </svg>
                                      Search Similar Courses
                                    </div>
                                  ),
                                  onSelect: () => searchSimilar(r),
                                },
                              ],
                            });
                          }}
                        >
                          <TableCell className="whitespace-normal break-words align-top">
                            <div className="flex flex-col">
                              <span className="font-medium">
                                {r.course_title || r.course_code || "—"}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {r.department?.name}{r.course_code ? ` · ${r.course_code}` : ""}
                              </span>
                            </div>
                          </TableCell>

                          <TableCell className="whitespace-normal break-words align-top">
                            {r.college ? (
                              <Link
                                target="_blank"
                                href={`/colleges/${r.college.college_id}`}
                                className="hover:underline"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {r.college.name || ""}
                              </Link>
                            ) : (
                              "—"
                            )}
                          </TableCell>

                          <TableCell
                            onClick={(e) => e.stopPropagation()}
                            className="whitespace-normal break-words align-top"
                          >
                            {r.description ? (
                              <div className="text-sm">
                                <span>
                                  {descExpanded || !descLong
                                    ? r.description
                                    : r.description.slice(0, 120) + "..."}
                                </span>
                                {descLong && (
                                  <button
                                    type="button"
                                    className="text-xs hover:text-primary hover:underline ml-1 inline"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setExpandedDescs((prev) => {
                                        const next = new Set(prev);
                                        next.has(r.course_id)
                                          ? next.delete(r.course_id)
                                          : next.add(r.course_id);
                                        return next;
                                      });
                                    }}
                                  >
                                    {descExpanded ? "Show less" : "Show more"}
                                  </button>
                                )}
                              </div>
                            ) : (
                              "—"
                            )}
                          </TableCell>

                          <TableCell
                            onClick={(e) => e.stopPropagation()}
                            className="whitespace-normal break-words align-top"
                          >
                            {(() => {
                              const withProf = sections.filter((sec: any) => sec.professor).length;
                              const total = sections.length;
                              const ratio = total > 0 ? withProf / total : 0;
                              const color = ratio === 0
                                ? "text-muted-foreground"
                                : ratio >= 1
                                  ? "text-emerald-600"
                                  : ratio >= 0.5
                                    ? "text-amber-500"
                                    : "text-muted-foreground";

                              if (uniqueProfs.length === 0) {
                                return <span className="text-muted-foreground">—</span>;
                              }

                              return (
                                <div className="text-sm space-y-1">
                                  <div>
                                    <Link
                                      href={`/professors/${uniqueProfs[0].professor_id}`}
                                      target="_blank"
                                      className="hover:underline hover:text-primary"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      {uniqueProfs[0].name}
                                    </Link>
                                    {uniqueProfs.length > 1 && (
                                      <span className="text-xs text-muted-foreground ml-1">
                                        +{uniqueProfs.length - 1}
                                      </span>
                                    )}
                                  </div>
                                  {total > 0 && (
                                    <span className={`text-[10px] font-medium ${color}`}>
                                      {withProf}/{total} sections
                                    </span>
                                  )}
                                </div>
                              );
                            })()}
                          </TableCell>

                          <TableCell
                            onClick={(e) => e.stopPropagation()}
                            className="whitespace-normal break-words align-top"
                          >
                            {hasTbs ? (
                              <div className="text-sm space-y-1">
                                {(tbExpanded ? r.textbooks.filter(isDisplayableTextbook) : r.textbooks.filter(isDisplayableTextbook).slice(0, 1)).map((tb: any) => (
                                  <div key={tb.isbn_13 || tb.asin || tb.title}>
                                    <Link
                                      href={`/textbook/${tb.isbn_13}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="hover:underline italic"
                                    >
                                      {tb.title}
                                    </Link>
                                    {tb.edition && (
                                      <span className="text-muted-foreground ml-1">
                                        ({tb.edition})
                                      </span>
                                    )}
                                  </div>
                                ))}
                                {r.textbooks.filter(isDisplayableTextbook).length > 1 && (
                                  <button
                                    type="button"
                                    className="text-xs hover:text-primary hover:underline"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setExpandedTbs((prev) => {
                                        const next = new Set(prev);
                                        next.has(r.course_id)
                                          ? next.delete(r.course_id)
                                          : next.add(r.course_id);
                                        return next;
                                      });
                                    }}
                                  >
                                    {tbExpanded
                                      ? "Show less"
                                      : `+${r.textbooks.filter(isDisplayableTextbook).length - 1} more`}
                                  </button>
                                )}
                              </div>
                            ) : (
                              "—"
                            )}
                          </TableCell>

                          <TableCell className="align-top">
                            <MatchScoreBadge score={r.score} />
                          </TableCell>
                        </TableRow>

                        {hasSections && sections.map((sec: any) => (
                          <TableRow key={sec.section_id} className="bg-muted/20 hover:bg-muted/40 border-b-0 last:border-b">
                            <TableCell className="pl-8 py-1 align-top" colSpan={1}>
                              <span className="text-xs text-muted-foreground">{sec.section_code || "—"}</span>
                            </TableCell>
                            <TableCell className="py-1 align-top text-xs text-muted-foreground">
                              {sec.semester && sec.term_year
                                ? `${sec.semester} ${sec.term_year}`
                                : sec.semester || sec.term_year || ""}
                            </TableCell>
                            <TableCell className="py-1 align-top text-xs text-muted-foreground">
                              {sec.instruction_mode || ""}
                            </TableCell>
                            <TableCell className="py-1 align-top text-xs text-muted-foreground">
                              {sec.professor ? (
                                <Link
                                  href={`/professors/${sec.professor.professor_id}`}
                                  target="_blank"
                                  className="hover:underline hover:text-primary"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {sec.professor.name}
                                </Link>
                              ) : ""}
                            </TableCell>
                            <TableCell className="py-1 align-top text-xs text-muted-foreground">
                              {sec.enrollment != null
                                ? `Enrollment: ${sec.enrollment}${sec.capacity ? ` / ${sec.capacity}` : ""}`
                                : ""}
                            </TableCell>
                            <TableCell className="py-1 align-top" />
                          </TableRow>
                        ))}
                        </React.Fragment>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
