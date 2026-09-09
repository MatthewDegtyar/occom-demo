"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { API_BASE_URL as API } from "@/lib/config";
import { Breadcrumbs } from "@/components/breadcrumbs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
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

const PAGE_SIZE = 50;

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const [dept, setDept] = useState<Department | null>(null);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [profsHasMore, setProfsHasMore] = useState(false);
  const [profsLoading, setProfsLoading] = useState(false);
  const [coursesHasMore, setCoursesHasMore] = useState(false);
  const [coursesLoading, setCoursesLoading] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [deptRes, profRes, courseRes] = await Promise.all([
          fetch(`${API}/departments/${id}`),
          fetch(`${API}/professors?department_id=${id}&limit=${PAGE_SIZE}&offset=0`),
          fetch(`${API}/courses?department_id=${id}&limit=${PAGE_SIZE}&offset=0`),
        ]);
        if (deptRes.ok) setDept(await deptRes.json());
        if (profRes.ok) {
          const data = await profRes.json();
          setProfessors(data);
          setProfsHasMore(data.length === PAGE_SIZE);
        }
        if (courseRes.ok) {
          const data = await courseRes.json();
          setCourses(data);
          setCoursesHasMore(data.length === PAGE_SIZE);
        }
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  async function loadMoreProfs() {
    setProfsLoading(true);
    try {
      const res = await fetch(`${API}/professors?department_id=${id}&limit=${PAGE_SIZE}&offset=${professors.length}`);
      if (res.ok) {
        const data: Professor[] = await res.json();
        setProfessors((prev) => [...prev, ...data]);
        setProfsHasMore(data.length === PAGE_SIZE);
      }
    } finally {
      setProfsLoading(false);
    }
  }

  async function loadMoreCourses() {
    setCoursesLoading(true);
    try {
      const res = await fetch(`${API}/courses?department_id=${id}&limit=${PAGE_SIZE}&offset=${courses.length}`);
      if (res.ok) {
        const data: Course[] = await res.json();
        setCourses((prev) => [...prev, ...data]);
        setCoursesHasMore(data.length === PAGE_SIZE);
      }
    } finally {
      setCoursesLoading(false);
    }
  }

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

  const breadcrumbItems = [
    { label: "Colleges", href: "/colleges" },
    ...(dept.college
      ? [{ label: dept.college.name, href: `/colleges/${dept.college.college_id}` }]
      : []),
    ...(dept.school
      ? [{ label: dept.school.name, href: `/schools/${dept.school.school_id}` }]
      : []),
    { label: dept.name },
  ];

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6 min-h-[calc(100vh-50px)]">
      <Breadcrumbs items={breadcrumbItems} />
      <Card>
        <CardHeader>
          <Badge variant="outline" className="w-fit font-mono">{dept.code}</Badge>
          <CardTitle>{dept.name}</CardTitle>
          <CardDescription>
            {dept.college && (
              <span>College: <Link href={`/colleges/${dept.college.college_id}`} className="hover:text-primary hover:underline">{dept.college.name}</Link></span>
            )}
            {dept.school && (
              <span> | School: <Link href={`/schools/${dept.school.school_id}`} className="hover:text-primary hover:underline">{dept.school.name}</Link></span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {dept.contact_email && <p>Email: {dept.contact_email}</p>}
          {dept.contact_phone && <p>Phone: {dept.contact_phone}</p>}
          {dept.website && (
            <p>
              Website:{" "}
              <span className="font-mono text-muted-foreground">
                {dept.website.replace(/^https?:\/\//, "")}
              </span>
            </p>
          )}
        </CardContent>
      </Card>

      {professors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Professors ({professors.length}{profsHasMore ? "+" : ""})</CardTitle>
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
                      <Link href={`/professors/${p.professor_id}`} className="font-medium hover:text-primary hover:underline">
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
            {profsHasMore && (
              <div className="flex justify-center pt-4">
                <Button variant="outline" size="sm" disabled={profsLoading} onClick={loadMoreProfs}>
                  {profsLoading ? "Loading..." : "Load More"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {courses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Courses ({courses.length}{coursesHasMore ? "+" : ""})</CardTitle>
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
                      <Link href={`/courses/${c.course_id}`} className="font-medium hover:text-primary hover:underline">
                        {c.course_title}
                      </Link>
                    </TableCell>
                    <TableCell>{c.credit_hours ?? "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {coursesHasMore && (
              <div className="flex justify-center pt-4">
                <Button variant="outline" size="sm" disabled={coursesLoading} onClick={loadMoreCourses}>
                  {coursesLoading ? "Loading..." : "Load More"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
