"use client";

import { use, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import Map, { Coordinate } from "@/components/map";
import { Spinner } from "@/components/ui/spinner";
import _professors from "@/.temp_data/merged_instructors.json";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { spawnContextMenu } from "@/components/gen-context-menu";
import { spawnTooltip } from "@/components/tooltip";
import fake_coursenames from "../../../../../.temp_data/fake_coursenames.json";

import { API_BASE_URL as API } from "@/lib/config";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function Page({
  params,
}: {
  params: Promise<{ query: string }>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { query: initialQuery } = use(params);
  const initialSensitivity = parseFloat(searchParams.get("s") || "0.35");

  const [value, setValue] = useState(initialQuery.replace(/%20/g, ""));

  const [s, setS] = useState(initialSensitivity);

  const [query, setQuery] = useState(initialQuery);
  const [searchSensitivity, setSearchSensitivity] =
    useState(initialSensitivity);

  const [results, setResults] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [coords, setCoords] = useState<
    (Coordinate & { number_students?: number; college_id?: number })[]
  >([
    {
      lat: 35.9118,
      lng: -79.051,
      label: "University of North Carolina at Chapel Hill (Chapel Hill, NC)",
      number_students: 1572,
      college_id: 199120,
    },
    {
      lat: 41.7407,
      lng: -111.814,
      label: "Utah State University (Logan, UT)",
      number_students: 199,
      college_id: 230728,
    },
  ]);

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

  const publishers = Array.from(
    new Set(dedupedTextbooks.map((tb) => tb.publisher).filter(Boolean))
  );

  const visibleTextbooks = sortedTextbooks.filter((tb) =>
    publisherFilter === "all" ? true : tb.publisher === publisherFilter
  );

  type Professor = {
    name: string;
    email?: string;
    department?: string;
  };

  function getRandomCourseName() {
    const number = Math.floor(Math.random() * 100);
    return fake_coursenames[number];
  }

  function pickRandomProfessor(list: Professor[]): Professor | null {
    if (!list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  }

  const search = async (q: string, sens: number) => {
    try {
      if (!q.trim()) return;
      setLoading(true);

      const res = await fetch(`${API}/vector_search/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q, k: 5, s: sens }),
      });

      const data = await res.json();

      const _results = (data.results || []).map((r: any) => ({
        ...r,
        professor: pickRandomProfessor(_professors),
      }));

      setResults(_results);
      console.log(_results);
      setValue(q);
      setSummary(data.summary || null);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  function calculateCourseMarketStudents() {
    return coords.reduce((sum, c) => sum + (c.number_students ?? 0), 0);
  }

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
      (c: any) => c.course_count
    );
    chartData = {
      labels,
      datasets: [
        {
          label: "Courses Returned",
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

  const collegePublisherCharts = summary?.publishers_by_college || {};
  const [collegeFilter, setCollegeFilter] = useState<string>("all");

  const visibleResults = results.filter((r) =>
    collegeFilter === "all" ? true : r.college?.name === collegeFilter
  );

  const colleges = Array.from(
    new Set(results.map((r) => r.college?.name).filter(Boolean))
  );

  if (loading) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center">
        <Spinner className="size-[50px]" />
      </div>
    );
  }

  return (
    <div className="p-5 w-full flex flex-col items-center min-h-[calc(100vh-50px)]">
      <div className="flex flex-col items-start gap-4 w-full">
        <form
          onSubmit={handleSubmit}
          className="flex flex-row items-end gap-5 bg-white p-4 rounded-2xl shadow-sm mb-6"
        >
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Search…"
            className="px-4 min-w-[300px] py-2 rounded-xl bg-neutral-100 border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-black/20 text-sm"
          />
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-neutral-600">
              Sensitivity
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={s}
                onChange={(e) => setS(parseFloat(e.target.value))}
                className="w-full"
              />
              <input
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={s}
                onChange={(e) =>
                  setS(
                    Math.min(1, Math.max(0, parseFloat(e.target.value) || 0))
                  )
                }
                className="w-20 px-2 py-1 rounded-md bg-neutral-100 border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-black/20"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-black text-white text-sm hover:bg-black/80 transition min-w-40"
          >
            Go
          </button>
        </form>

        <div className="flex flex-col w-full ">
          <div className="">
            <Separator orientation="horizontal" className="mt-4 mb-4" />
            {summary && (
              <div className="w-full mt-4 mb-4 rounded-xl bg-white">
                <div className="flex flex-col items-start">
                  <h2 className="text-lg font-semibold">Summary</h2>

                  <div className="flex flex-wrap items-center gap-4 text-sm p-1">
                    <p>
                      <span className="font-medium">Colleges Returned:</span>{" "}
                      {summary.college_count}
                    </p>
                    <p>
                      <span className="font-medium">Number of Courses:</span>{" "}
                      {results.length}
                    </p>
                    <p>
                      <span className="font-medium">Number of Professors:</span>{" "}
                      {results.length}
                    </p>
                    <p>
                      <span className="font-medium">
                        Number of Students in Market:
                      </span>{" "}
                      {calculateCourseMarketStudents()}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <Map coords={coords} />
                </div>
                <div className="w-full grid grid-cols-3">
                  {/**
                  {chartData && (
                    <div className="w-full mt-4 bg-white rounded-xl">
                      <h3 className="font-semibold mb-2">
                        Courses per College
                      </h3>
                      <Bar data={chartData} />
                    </div>
                  )}
                  */}
                  {publisherChart && (
                    <div className="w-full mt-10 bg-white p-4 rounded-xl">
                      <h3 className="font-semibold mb-2">
                        Textbooks per Publisher
                      </h3>
                      <Bar data={publisherChart} />
                    </div>
                  )}

                  {Object.entries(collegePublisherCharts).map(
                    ([collegeId, pubCounts]: any) => {
                      const collegeName =
                        summary.colleges[collegeId]?.name || collegeId;

                      return (
                        <div
                          key={collegeId}
                          className="w-full mt-10 bg-white p-4 rounded-xl"
                        >
                          <h3 className="font-semibold mb-2">
                            {collegeName} — Textbooks per Publisher
                          </h3>
                          <Bar
                            data={{
                              labels: Object.keys(pubCounts),
                              datasets: [
                                {
                                  label: "Textbooks",
                                  data: Object.values(pubCounts),
                                  backgroundColor: "rgba(0,0,80,0.7)",
                                },
                              ],
                            }}
                          />
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            )}

            <Separator orientation="horizontal" className="mt-4 mb-4" />
            <h2 className="text-lg font-semibold">Textbooks</h2>

            <div className="flex flex-wrap gap-4 mb-4 items-center p-1">
              {/* Sort */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium">Sort by usage</label>
                <select
                  value={sortByUsage}
                  onChange={(e) =>
                    setSortByUsage(e.target.value as "asc" | "desc")
                  }
                  className="border rounded-md px-2 py-1 text-sm"
                >
                  <option value="desc">Most used</option>
                  <option value="asc">Least used</option>
                </select>
              </div>

              {/* Filter */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium">Publisher</label>
                <select
                  value={publisherFilter}
                  onChange={(e) => setPublisherFilter(e.target.value)}
                  className="border rounded-md px-2 py-1 text-sm"
                >
                  <option value="all">All</option>
                  {publishers.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {visibleTextbooks.length === 0 && (
              <p className="text-center">No results found.</p>
            )}
            {visibleTextbooks.length > 0 && (
              <Table className="table-fixed w-full">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[260px]">Title</TableHead>
                    <TableHead>Edition</TableHead>
                    <TableHead>Contributors</TableHead>
                    <TableHead>Publisher</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead>Pages</TableHead>
                    <TableHead>ISBN-13</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Used</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {visibleTextbooks.map((tb) => (
                    <TableRow key={tb.isbn_13}>
                      <TableCell className="whitespace-normal wrap-break-word max-w-[260px]">
                        <a
                          href={tb.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline"
                        >
                          {tb.title}
                        </a>
                      </TableCell>

                      <TableCell className="whitespace-normal">
                        {tb.edition ?? "—"}
                      </TableCell>

                      <TableCell className="whitespace-normal wrap-break-word max-w-[220px]">
                        {tb.contributors?.join(", ") ?? "—"}
                      </TableCell>

                      <TableCell className="whitespace-normal wrap-break-word max-w-[180px]">
                        {tb.publisher}
                      </TableCell>

                      <TableCell>{tb.publication_year ?? "—"}</TableCell>

                      <TableCell>{tb.print_length ?? "—"}</TableCell>

                      <TableCell className="font-mono text-sm">
                        {tb.isbn_13}
                      </TableCell>

                      <TableCell className="text-right">
                        {tb.list_price ? `$${tb.list_price}` : "—"}
                      </TableCell>

                      <TableCell className="text-right">{tb.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          <Separator orientation="horizontal" className="mt-4 mb-4" />
          <h2 className="text-lg font-semibold">Courses</h2>

          {/* College Filter */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">College</label>
            <select
              value={collegeFilter}
              onChange={(e) => setCollegeFilter(e.target.value)}
              className="border rounded-md px-2 py-1 text-sm"
            >
              <option value="all">All</option>
              {colleges.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="p-1">
            <div className="w-full">
              {visibleResults.length === 0 && (
                <p className="text-center">No results found.</p>
              )}

              {visibleResults.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Dept/Course Code</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Match Score</TableHead>
                      <TableHead>College</TableHead>
                      <TableHead>Professor</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Textbooks</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {visibleResults.map((r) => (
                      <TableRow
                        key={r.section_id}
                        className="cursor-pointer hover:bg-muted/50"
                        onMouseOver={(e) => {
                          const target = e.currentTarget as HTMLElement;
                          spawnTooltip(target, {
                            content: (
                              <div className="flex items-center gap-1">
                                Right Click Me
                              </div>
                            ),
                            offsetX: 5,
                            offsetY: -30,
                          });
                        }}
                        onClick={() =>
                          window.open(
                            `/course_sections/${r.section_id}`,
                            "_blank"
                          )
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
                        <TableCell>
                          <div className="flex flex-col">
                            <span>{r.department.name}</span>
                            <span>
                              {r.course_code && r.section_code
                                ? `${r.course_code} - ${r.section_code}`
                                : r.course_code || r.section_code || ""}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className=" font-bold">
                          {getRandomCourseName()}
                        </TableCell>

                        <TableCell>
                          <span className="text-xs p-1 px-2 bg-neutral-300 rounded-lg">
                            {(r.score * 100).toFixed(2)}%
                          </span>
                        </TableCell>

                        <TableCell className="whitespace-pre-wrap">
                          {r.college ? (
                            <a
                              target="_blank"
                              href={`/colleges/${r.college.college_id}`}
                              className="hover:underline"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {r.college.name ? `(${r.college.name})` : ""}
                            </a>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell>
                          {r.professor ? (
                            <a
                              href={`/professor/${r.professor.name}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className=" hover:underline"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {r.professor.name}
                            </a>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell
                          onClick={(e) => e.stopPropagation()}
                          className="max-w-[300px] break-words whitespace-pre-wrap"
                        >
                          {r.description
                            ? r.description.length > 200
                              ? r.description.slice(0, 200) + "…"
                              : r.description
                            : "—"}
                        </TableCell>
                        <TableCell>
                          {r.textbooks && r.textbooks.length > 0 ? (
                            <ul className="list-disc pl-4 space-y-1 whitespace-pre-wrap">
                              {r.textbooks.map((tb: any) => (
                                <li key={tb.isbn_13 || tb.asin || tb.title}>
                                  <a
                                    href={`/textbook/${tb.isbn_13}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className=" hover:underline italic"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {tb.title}
                                  </a>

                                  {tb.edition && (
                                    <span className="text-muted-foreground ml-1">
                                      ({tb.edition})
                                    </span>
                                  )}

                                  {tb.publication_year && (
                                    <span className="text-muted-foreground ml-1">
                                      • {tb.publication_year}
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
