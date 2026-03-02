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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Department = {
  department_id: number;
  name: string;
  code: string;
  contact_email?: string;
  contact_phone?: string;
  website?: string;
  college?: { college_id: number; name: string };
  school?: { school_id: number; name: string };
};

type Professor = {
  professor_id: number;
  name: string;
  title?: string;
  emails?: string[];
};

type Course = {
  course_id: number;
  course_code: string;
  course_title: string;
  credit_hours?: number;
};

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const [dept, setDept] = useState<Department | null>(null);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [deptRes, profRes, courseRes] = await Promise.all([
          fetch(`${API}/departments/${id}`),
          fetch(`${API}/professors?department_id=${id}&limit=100`),
          fetch(`${API}/courses?department_id=${id}&limit=100`),
        ]);
        if (deptRes.ok) setDept(await deptRes.json());
        if (profRes.ok) setProfessors(await profRes.json());
        if (courseRes.ok) setCourses(await courseRes.json());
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
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!dept) {
    return <div className="mx-auto max-w-4xl p-6"><p className="text-destructive">Department not found</p></div>;
  }

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6 min-h-[calc(100vh-50px)]">
      <Card>
        <CardHeader>
          <Badge variant="outline" className="w-fit font-mono">{dept.code}</Badge>
          <CardTitle>{dept.name}</CardTitle>
          <CardDescription>
            {dept.college && (
              <span>College: <Link href={`/colleges/${dept.college.college_id}`} className="text-primary hover:underline">{dept.college.name}</Link></span>
            )}
            {dept.school && (
              <span> | School: <Link href={`/schools/${dept.school.school_id}`} className="text-primary hover:underline">{dept.school.name}</Link></span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {dept.contact_email && <p>Email: {dept.contact_email}</p>}
          {dept.contact_phone && <p>Phone: {dept.contact_phone}</p>}
          {dept.website && (
            <a href={dept.website} target="_blank" className="text-primary hover:underline">
              Website
            </a>
          )}
        </CardContent>
      </Card>

      {professors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Professors ({professors.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Email</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {professors.map((p) => (
                  <TableRow key={p.professor_id}>
                    <TableCell>
                      <Link href={`/professors/${p.professor_id}`} className="text-primary hover:underline font-medium">
                        {p.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{p.title || "—"}</TableCell>
                    <TableCell className="text-sm">
                      {Array.isArray(p.emails) && p.emails.length > 0 ? p.emails[0] : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {courses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Courses ({courses.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Credits</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.map((c) => (
                  <TableRow key={c.course_id}>
                    <TableCell className="font-mono text-sm">{c.course_code}</TableCell>
                    <TableCell>
                      <Link href={`/courses/${c.course_id}`} className="text-primary hover:underline font-medium">
                        {c.course_title}
                      </Link>
                    </TableCell>
                    <TableCell>{c.credit_hours ?? "—"}</TableCell>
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
