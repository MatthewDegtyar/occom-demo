"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

function RichTextBlock({ text }: { text: string }) {
  return (
    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
      {text.trim()}
    </p>
  );
}

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
import { API_BASE_URL as API } from "@/lib/config";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MatchConfidenceBadge } from "@/components/match-confidence-badge";
import { Breadcrumbs } from "@/components/breadcrumbs";

type Course = {
  course_id: number;
  course_code: string;
  course_title: string;
  course_level?: string;
  credit_hours?: number;
  level?: string;
  short_description?: string;
  long_description?: string;
  instruction_mode?: string;
  avg_enrollment?: number;
  sections_count?: number;
  market_size?: number;
  department?: { department_id: number; name: string; code: string };
  school?: { school_id: number; name: string };
  college?: { college_id: number; name: string; abbreviation?: string };
  sections?: Section[];
  available_academic_years?: number[];
};

type Section = {
  section_id: number;
  section_code?: string;
  semester?: string;
  term_year?: number;
  academic_year?: number;
  enrollment?: number;
  professor_id?: number;
  professor?: { name: string };
  file_url?: string;
  description?: string;
  learning_objectives?: string;
  readings?: string;
};

type Match = {
  id: number;
  professor_id: number;
  professor_name: string;
  professor_title?: string;
  composite_score: number;
  source_reliability: string;
  information_accuracy: number;
  is_verified: boolean;
};

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [courseRes, matchRes] = await Promise.all([
          fetch(`${API}/courses/${id}`),
          fetch(`${API}/matching/by-course/${id}`),
        ]);
        if (!courseRes.ok) throw new Error("Course not found");
        const courseData = await courseRes.json();
        setCourse(courseData);
        if (courseData.available_academic_years?.length) {
          setSelectedYear(courseData.available_academic_years[0]);
        }
        if (matchRes.ok) setMatches(await matchRes.json());
      } catch {
        setError("Failed to load course");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl p-6 space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6 min-h-[calc(100vh-50px)]">
      <Breadcrumbs items={[
        { label: "Colleges", href: "/colleges" },
        ...(course.college
          ? [{ label: course.college.name, href: `/colleges/${course.college.college_id}` }]
          : []),
        ...(course.school
          ? [{ label: course.school.name, href: `/schools/${course.school.school_id}` }]
          : []),
        ...(course.department
          ? [{ label: course.department.name, href: `/departments/${course.department.department_id}` }]
          : []),
        { label: course.course_title },
      ]} />
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="font-mono">{course.course_code}</Badge>
            {course.level && <Badge variant="secondary">{course.level}</Badge>}
          </div>
          <CardTitle className="mt-2">{course.course_title}</CardTitle>
          {(course.department || course.school) && (
            <CardDescription>
              {course.department && (
                <Link href={`/departments/${course.department.department_id}`} className="hover:text-primary hover:underline">
                  {course.department.name}
                </Link>
              )}
              {course.school && (
                <>{course.department && " | "}<Link href={`/schools/${course.school.school_id}`} className="hover:text-primary hover:underline">
                  {course.school.name}
                </Link></>
              )}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 text-sm text-muted-foreground">
            {course.credit_hours != null && <span>Credits: {course.credit_hours}</span>}
            {course.instruction_mode && <span>Mode: {course.instruction_mode}</span>}
            {course.avg_enrollment != null && <span>Avg Enrollment: {Math.round(course.avg_enrollment)}</span>}
            {course.sections_count != null && <span>Sections: {course.sections_count}</span>}
          </div>

          {course.short_description && (
            <>
              <Separator />
              <p className="text-sm leading-relaxed">{course.short_description}</p>
            </>
          )}

          {course.long_description && (
            <>
              <Separator />
              <p className="text-sm leading-relaxed text-muted-foreground">{course.long_description}</p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Matched Professors */}
      {matches.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Matched Professors</CardTitle>
            <CardDescription>Professors matched to this course by the matching pipeline</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Professor</TableHead>
                  <TableHead className="max-w-[200px]">Title</TableHead>
                  <TableHead>Confidence</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matches.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>
                      <Link href={`/professors/${m.professor_id}`} className="font-medium hover:hover:text-primary hover:underline">
                        {m.professor_name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-[200px] truncate">{m.professor_title || "—"}</TableCell>
                    <TableCell><MatchConfidenceBadge score={m.composite_score} isVerified={m.is_verified} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Course Sections */}
      {course.sections && course.sections.length > 0 && (() => {
        const ayList = course.available_academic_years || [];
        const ayIdx = selectedYear != null ? ayList.indexOf(selectedYear) : -1;
        const filteredSections = selectedYear != null
          ? course.sections!.filter((s) => s.academic_year === selectedYear)
          : course.sections!;
        const formatAY = (n: number) => `${n}-${n + 1}`;
        return (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Sections{" "}
              <span className="text-sm font-normal text-muted-foreground">
                ({filteredSections.length})
              </span>
            </CardTitle>
          </CardHeader>
          {ayList.length > 0 && selectedYear != null && (
            <div className="flex items-center gap-3 pb-2 pt-0 px-6">
              <button
                disabled={ayIdx <= 0}
                onClick={() => setSelectedYear(ayList[ayIdx - 1])}
                className="text-sm px-2 py-1 rounded hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Newer academic year"
              >
                ◀
              </button>
              <span className="text-sm font-medium tabular-nums min-w-[90px] text-center">
                {formatAY(selectedYear)}
              </span>
              <button
                disabled={ayIdx >= ayList.length - 1}
                onClick={() => setSelectedYear(ayList[ayIdx + 1])}
                className="text-sm px-2 py-1 rounded hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Older academic year"
              >
                ▶
              </button>
            </div>
          )}
          <CardContent>
            {filteredSections.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No sections for this academic year.
              </p>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Section</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Professor</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...filteredSections]
                  .sort((a, b) => {
                    const score = (s: Section) =>
                      (s.description ? 1 : 0) + (s.learning_objectives ? 1 : 0) +
                      (s.readings ? 1 : 0) + (s.file_url ? 1 : 0);
                    return score(b) - score(a);
                  })
                  .map((s) => {
                  const hasDetail = s.description || s.learning_objectives || s.readings || s.file_url;
                  const isExpanded = expandedSection === s.section_id;
                  return (
                    <>
                      <TableRow
                        key={s.section_id}
                        className={hasDetail ? "cursor-pointer hover:bg-muted/50" : ""}
                        onClick={() => hasDetail && setExpandedSection(isExpanded ? null : s.section_id)}
                      >
                        <TableCell className="font-mono text-sm">{s.section_code || "—"}</TableCell>
                        <TableCell>{s.semester || "—"}</TableCell>
                        <TableCell>{s.term_year || "—"}</TableCell>
                        <TableCell>
                          {s.professor ? (
                            <Link
                              href={`/professors/${s.professor_id}`}
                              className="hover:text-primary hover:underline"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {s.professor.name}
                            </Link>
                          ) : "—"}
                        </TableCell>
                        <TableCell className="w-6">
                          {hasDetail && (
                            <span className="text-muted-foreground text-xs select-none">
                              {isExpanded ? "▲" : "▼"}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                      {isExpanded && (
                        <TableRow key={`${s.section_id}-detail`}>
                          <TableCell colSpan={6} className="p-0">
                            <div className="border-t bg-muted/20 px-6 py-5 space-y-5">

                              {/* Top bar: pills + PDF button */}
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <div className="flex gap-2 flex-wrap">
                                  {s.description && (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); scrollTo(`sec-${s.section_id}-desc`); }}
                                      className="text-xs bg-background border rounded-full px-2.5 py-0.5 text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors cursor-pointer"
                                    >
                                      Description
                                    </button>
                                  )}
                                  {s.learning_objectives && (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); scrollTo(`sec-${s.section_id}-obj`); }}
                                      className="text-xs bg-background border rounded-full px-2.5 py-0.5 text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors cursor-pointer"
                                    >
                                      Objectives
                                    </button>
                                  )}
                                  {s.readings && (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); scrollTo(`sec-${s.section_id}-read`); }}
                                      className="text-xs bg-background border rounded-full px-2.5 py-0.5 text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors cursor-pointer"
                                    >
                                      Readings
                                    </button>
                                  )}
                                </div>
                                {s.file_url && (
                                  <a
                                    href={`https://deggie-dev-1.s3.amazonaws.com/${s.file_url}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                    View Syllabus PDF
                                  </a>
                                )}
                              </div>

                              {s.description && (
                                <div id={`sec-${s.section_id}-desc`} className="scroll-mt-4 space-y-2 rounded-lg border bg-background p-4">
                                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</p>
                                  <RichTextBlock text={s.description} />
                                </div>
                              )}

                              {s.learning_objectives && (
                                <div id={`sec-${s.section_id}-obj`} className="scroll-mt-4 space-y-2 rounded-lg border bg-background p-4">
                                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Learning Objectives</p>
                                  <RichTextBlock text={s.learning_objectives} />
                                </div>
                              )}

                              {s.readings && (
                                <div id={`sec-${s.section_id}-read`} className="scroll-mt-4 space-y-2 rounded-lg border bg-background p-4">
                                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Readings & Materials</p>
                                  <RichTextBlock text={s.readings} />
                                </div>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  );
                })}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
        );
      })()}
    </div>
  );
}
