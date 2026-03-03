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
import { Input } from "@/components/ui/input";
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
import { Download, ChevronDown, X } from "lucide-react";
import Link from "next/link";

import { API_BASE_URL as API } from "@/lib/config";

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

export default function Page({
  params,
}: {
  params: Promise<{ query: string }>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { query: initialQuery } = use(params);
  const initialSensitivity = parseFloat(searchParams.get("s") || "500");

  const [value, setValue] = useState(initialQuery.replace(/%20/g, " "));

  const [s, setS] = useState(initialSensitivity);

  const [query, setQuery] = useState(initialQuery);
  const [searchSensitivity, setSearchSensitivity] =
    useState(initialSensitivity);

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

  const allTextbooks: Textbook[] = results.flatMap((r) => r.textbooks || []);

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

  const search = async (q: string, sens: number) => {
    try {
      if (!q.trim()) return;
      setLoading(true);
      setBuildingMsg(null);

      const res = await fetch(`${API}/vector_search/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q, k: sens, s: sens }),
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;

    setQuery(value);
    setSearchSensitivity(s);
    router.replace(`/market/search/${encodeURIComponent(value)}?s=${s}`);
  };

  useEffect(() => {
    search(query, searchSensitivity);
  }, [query, searchSensitivity]);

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
      ? {
          labels: Object.keys(summary.publisher_counts),
          datasets: [
            {
              label: "Textbooks",
              data: Object.values(summary.publisher_counts),
              backgroundColor: "rgba(30,30,30,0.8)",
            },
          ],
        }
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
      "professor",
      "description",
      "match_score",
    ];
    const rows = visibleResults.map((r) => [
      r.course_code || "",
      r.course_title || "",
      r.department?.name || "",
      r.college?.name || "",
      r.professor?.name || "",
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
      <div className="flex flex-col items-start gap-4 w-full">
        {/* Search Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-row items-end gap-4 bg-white p-4 rounded-2xl shadow-sm mb-2 w-full max-w-4xl"
        >
          <Input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g., Introduction to Psychology, Risk Analysis, Human Behavior"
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

        {/* Summary Bar */}
        {summary && (
          <div className="flex items-center gap-4 text-sm px-1">
            <span>
              <strong>{visibleResults.length}</strong>{" "}
              {visibleResults.length < totalCourses
                ? `of ${totalCourses} `
                : ""}
              matching courses ({totalSections} sections) across{" "}
              <strong>{totalColleges}</strong> colleges
            </span>
          </div>
        )}

        <div className="flex flex-col w-full">
          {summary && (
            <div className="w-full mt-2 mb-4 rounded-xl bg-white">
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
                        <a
                          href={tb.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline"
                        >
                          {tb.title}
                        </a>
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
                      <col className="w-[15%]" />
                      <col className="w-[12%]" />
                      <col className="w-[21%]" />
                      <col className="w-[22%]" />
                      <col className="w-[10%]" />
                    </colgroup>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Course</TableHead>
                        <TableHead>College</TableHead>
                        <TableHead>Professor</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Textbooks</TableHead>
                        <TableHead>Match Score</TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {visibleResults.map((r) => {
                        const descExpanded = expandedDescs.has(r.course_id);
                        const tbExpanded = expandedTbs.has(r.course_id);
                        const descLong = r.description && r.description.length > 120;
                        const hasTbs = r.textbooks && r.textbooks.length > 0;
                        const sections = r.sections || [];
                        const hasSections = sections.length > 0;

                        return (
                        <React.Fragment key={r.course_id}>
                        <TableRow
                          className="cursor-pointer hover:bg-muted/50 align-top border-b-0"
                          onClick={() =>
                            window.open(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/courses/${r.course_id}`, "_blank")
                          }
                          onContextMenu={(e) => {
                            const _props = "hover:bg-neutral-100 p-1";
                            spawnContextMenu(e, {
                              items: [
                                {
                                  element: (
                                    <div
                                      className={`${_props} rounded-sm flex items-center gap-2 whitespace-nowrap`}
                                    >
                                      <svg
                                        className="w-4 h-4 text-gray-800 dark:text-white"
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
                                  onSelect: () => [
                                    console.log(r.description),
                                    search(r.description, s),
                                  ],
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

                          <TableCell className="whitespace-normal break-words align-top text-muted-foreground">
                            {r.professor ? (
                              <Link
                                target="_blank"
                                href={`/professors/${r.professor.professor_id}`}
                                className="hover:underline text-foreground"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {r.professor.name}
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
                                    className="text-xs text-primary hover:underline ml-1 inline"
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
                            {hasTbs ? (
                              <div className="text-sm space-y-1">
                                {(tbExpanded ? r.textbooks : r.textbooks.slice(0, 1)).map((tb: any) => (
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
                                {r.textbooks.length > 1 && (
                                  <button
                                    type="button"
                                    className="text-xs text-primary hover:underline"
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
                                      : `+${r.textbooks.length - 1} more`}
                                  </button>
                                )}
                              </div>
                            ) : (
                              "—"
                            )}
                          </TableCell>

                          <TableCell className="align-top">
                            <span className="text-xs p-1 px-2 bg-neutral-300 rounded-lg whitespace-nowrap">
                              {(r.score * 100).toFixed(2)}%
                            </span>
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
                            <TableCell className="py-1 align-top text-xs">
                              {sec.professor ? (
                                <Link
                                  href={`/professors/${sec.professor.professor_id}`}
                                  target="_blank"
                                  className="hover:underline text-muted-foreground"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {sec.professor.name}
                                </Link>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </TableCell>
                            <TableCell className="py-1 align-top text-xs text-muted-foreground">
                              {sec.instruction_mode || ""}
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
