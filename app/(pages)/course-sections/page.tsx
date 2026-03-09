"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { API_BASE_URL as API } from "@/lib/config";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Section = {
  section_id: number;
  section_code?: string;
  course_code?: string;
  semester?: string;
  term_year?: number;
  enrollment?: number;
  course_id?: number;
  professor_id?: number;
  course?: { course_id: number; course_code: string; course_title: string };
  professor?: { professor_id: number; name: string };
};

function CourseSectionsContent() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<Section[]>([]);
  const [courseFilter, setCourseFilter] = useState(searchParams.get("course_id") || "");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const limit = 50;

  async function load(reset = false) {
    setLoading(true);
    const o = reset ? 0 : offset;
    const params = new URLSearchParams({ limit: String(limit), offset: String(o) });
    if (courseFilter) params.set("course_id", courseFilter);
    if (semesterFilter) params.set("semester", semesterFilter);
    const res = await fetch(`${API}/course_sections?${params}`);
    const json = await res.json();
    if (reset) {
      setData(json);
      setOffset(json.length);
    } else {
      setData((prev) => [...prev, ...json]);
      setOffset(o + json.length);
    }
    setHasMore(json.length === limit);
    setLoading(false);
  }

  useEffect(() => {
    load(true);
  }, []);

  function handleFilter() {
    load(true);
  }

  return (
    <div className="p-6 space-y-4 max-w-7xl mx-auto">
      <h1 className="text-3xl font-semibold">Course Sections</h1>
      <div className="flex gap-2">
        <Input
          placeholder="Course ID..."
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="max-w-[160px]"
        />
        <Input
          placeholder="Semester (e.g. Fall)..."
          value={semesterFilter}
          onChange={(e) => setSemesterFilter(e.target.value)}
          className="max-w-[200px]"
        />
        <Button onClick={handleFilter}>Filter</Button>
      </div>

      {data.length === 0 && !loading && <p className="text-muted-foreground">No sections found.</p>}

      {data.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Section Code</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Semester</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Enrollment</TableHead>
                <TableHead>Professor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((s) => (
                <TableRow key={s.section_id}>
                  <TableCell className="font-mono text-sm">{s.section_code || s.course_code || "—"}</TableCell>
                  <TableCell>
                    {s.course ? (
                      <Link href={`/courses/${s.course.course_id}`} className="hover:text-primary hover:underline">
                        {s.course.course_title}
                      </Link>
                    ) : `Course #${s.course_id}`}
                  </TableCell>
                  <TableCell>{s.semester || "—"}</TableCell>
                  <TableCell>{s.term_year || "—"}</TableCell>
                  <TableCell>{s.enrollment ?? "—"}</TableCell>
                  <TableCell>
                    {s.professor ? (
                      <Link href={`/professors/${s.professor_id}`} className="hover:text-primary hover:underline">
                        {s.professor.name}
                      </Link>
                    ) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {hasMore && (
        <Button variant="outline" onClick={() => load(false)} disabled={loading}>
          {loading ? "Loading..." : "Load More"}
        </Button>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <CourseSectionsContent />
    </Suspense>
  );
}
