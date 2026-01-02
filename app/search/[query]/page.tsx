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

  const [value, setValue] = useState(initialQuery);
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
    asin?: string;
    title: string;
    url?: string;
    publisher?: string;
  };

  const allTextbooks: Textbook[] = results.flatMap((r) => r.textbooks || []);

  const textbookCounts = allTextbooks.reduce((acc: any, tb) => {
    const key = tb.isbn_13 || tb.asin || tb.title;
    if (!acc[key]) {
      acc[key] = { ...tb, count: 0 };
    }
    acc[key].count += 1;
    return acc;
  }, {});

  const top5Textbooks = Object.values(textbookCounts)
    .sort((a: any, b: any) => b.count - a.count)
    .slice(0, 5);

  type Professor = {
    name: string;
    email?: string;
    department?: string;
  };

  function pickRandomProfessor(list: Professor[]): Professor | null {
    if (!list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  }

  const search = async (q: string, sens: number) => {
    try {
      if (!q.trim()) return;
      setLoading(true);

      const res = await fetch("http://localhost:8000/vector_search/search", {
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
      setSummary(data.summary || null);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  function calculateCourseMarketStudents() {
    return coords.reduce(
      (sum, c) => sum + (c.number_students ?? 0),
      0
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;

    setQuery(value);
    setSearchSensitivity(s);
    router.replace(`/search/${encodeURIComponent(value)}?s=${s}`);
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

  if (loading) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center">
        <Spinner className="size-[50px]" />
      </div>
    );
  }

  return (
    <div className="p-5 w-full flex flex-col items-center">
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

        <Map coords={coords} />

        <div className="flex flex-col items-center w-full">
          {summary && (
            <div className="w-full mb-4 p-5 border rounded-xl bg-white shadow-sm">
              <div className="flex flex-col items-start">
                <h2 className="text-lg font-semibold">Summary</h2>
                <div className="flex flex-wrap items-center gap-4 text-sm">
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

              <div className="w-full grid grid-cols-3">
                {chartData && (
                  <div className="w-full mt-4 bg-white p-4 rounded-xl">
                    <h3 className="font-semibold mb-2">Courses per College</h3>
                    <Bar data={chartData} />
                  </div>
                )}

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

          {top5Textbooks.length > 0 && (
            <div className="w-full mb-6 p-5 border rounded-xl bg-white shadow-sm">
              <h3 className="text-lg font-semibold mb-3">
                Top 5 Most Used Textbooks
              </h3>

              <ul className="list-disc ml-5 space-y-2 text-sm">
                {top5Textbooks.map((tb: any) => (
                  <li key={tb.isbn_13 || tb.asin || tb.title}>
                    <a
                      href={`/textbook/${tb.isbn_13}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {tb.title}
                    </a>
                    <span className="text-neutral-500 ml-2">
                      (used in {tb.count} courses)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results.length === 0 && <p>No results found.</p>}

          {results.map((r) => (
            <div
              className="w-full"
              key={r.section_id}
              onClick={() =>
                window.open(`/course_sections/${r.section_id}`, "_blank")
              }
              style={{
                border: "1px solid #ccc",
                padding: 15,
                marginBottom: 20,
                cursor: "pointer",
              }}
            >
              <h2>
                Section {r.section_id} (Course {r.course_id})
              </h2>

              <p>
                <b>Score:</b> {r.score.toFixed(4)}
              </p>

              {r.college && (
                <p>
                  <b>College:</b> {r.college.name}{" "}
                  {r.college.abbreviation
                    ? `(${r.college.abbreviation})`
                    : ""}
                </p>
              )}

              {r.department && (
                <p>
                  <b>Department:</b> {r.department.name} ({r.department.code})
                </p>
              )}

              {r.professor && (
                <p>
                  <b>Professor:</b>{" "}
                  <a
                    href={`/professor/${r.professor.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: "#2563eb",
                      textDecoration: "underline",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {r.professor.name}
                  </a>
                </p>
              )}

              <p style={{ whiteSpace: "pre-wrap" }}>
                <b>Description:</b> {r.description}
              </p>

              {r.textbooks && r.textbooks.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <h4 style={{ fontWeight: 600, marginBottom: 6 }}>
                    Textbooks
                  </h4>

                  <ul style={{ paddingLeft: 20 }}>
                    {r.textbooks.map((tb: any) => (
                      <li key={tb.isbn_13 || tb.asin || tb.title}>
                        <a
                          href={`/textbook/${tb.isbn_13}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: "#2563eb",
                            textDecoration: "underline",
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {tb.title}
                        </a>

                        {tb.edition && (
                          <span style={{ color: "#666", marginLeft: 6 }}>
                            ({tb.edition})
                          </span>
                        )}

                        {tb.publication_year && (
                          <span style={{ color: "#666", marginLeft: 6 }}>
                            • {tb.publication_year}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
