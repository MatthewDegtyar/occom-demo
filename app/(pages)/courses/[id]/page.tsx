"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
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
import { MatchScoreBadge } from "@/components/match-score-badge";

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
  sections?: Section[];
};

type Section = {
  section_id: number;
  section_code?: string;
  semester?: string;
  term_year?: number;
  enrollment?: number;
  professor_id?: number;
  professor?: { name: string };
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

  useEffect(() => {
    async function fetchData() {
      try {
        const [courseRes, matchRes] = await Promise.all([
          fetch(`${API}/courses/${id}`),
          fetch(`${API}/matching/by-course/${id}`),
        ]);
        if (!courseRes.ok) throw new Error("Course not found");
        setCourse(await courseRes.json());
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
                <Link href={`/departments/${course.department.department_id}`} className="text-primary hover:underline">
                  {course.department.name}
                </Link>
              )}
              {course.school && (
                <>{course.department && " | "}<Link href={`/schools/${course.school.school_id}`} className="text-primary hover:underline">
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
                  <TableHead>Title</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Reliability</TableHead>
                  <TableHead>Accuracy</TableHead>
                  <TableHead>Verified</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matches.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>
                      <Link href={`/professors/${m.professor_id}`} className="text-primary hover:underline font-medium">
                        {m.professor_name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{m.professor_title || "—"}</TableCell>
                    <TableCell><MatchScoreBadge score={m.composite_score} /></TableCell>
                    <TableCell>
                      <Badge className={{"A":"bg-green-600 text-white","B":"bg-blue-500 text-white","C":"bg-yellow-500 text-black","D":"bg-orange-500 text-white","E":"bg-orange-500 text-white","F":"bg-red-500 text-white"}[m.source_reliability] ?? "bg-muted"}>
                        {m.source_reliability}
                      </Badge>
                    </TableCell>
                    <TableCell><Badge variant="outline">{m.information_accuracy}</Badge></TableCell>
                    <TableCell>{m.is_verified ? <Badge className="bg-green-600 text-white">Yes</Badge> : "No"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Course Sections */}
      {course.sections && course.sections.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sections</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Section</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Enrollment</TableHead>
                  <TableHead>Professor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {course.sections.map((s) => (
                  <TableRow key={s.section_id}>
                    <TableCell className="font-mono text-sm">{s.section_code || "—"}</TableCell>
                    <TableCell>{s.semester || "—"}</TableCell>
                    <TableCell>{s.term_year || "—"}</TableCell>
                    <TableCell>{s.enrollment ?? "—"}</TableCell>
                    <TableCell>
                      {s.professor ? (
                        <Link href={`/professors/${s.professor_id}`} className="text-primary hover:underline">
                          {s.professor.name}
                        </Link>
                      ) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
