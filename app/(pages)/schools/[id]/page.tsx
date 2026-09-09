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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

type School = {
  school_id: number;
  name: string;
  code: string;
  website?: string;
  contact_email?: string;
  contact_phone?: string;
  college?: { college_id: number; name: string; abbreviation?: string };
  departments_count?: number;
  courses_count?: number;
  professors_count?: number;
};

type Department = {
  department_id: number;
  name: string;
  code: string;
};

type CourseRow = {
  course_id: number;
  course_code: string;
  course_title: string;
  credit_hours?: number;
  department?: { department_id: number; name: string; code: string };
};

type ProfessorRow = {
  professor_id: number;
  name: string;
  title?: string;
  emails?: string[];
  department?: { department_id: number; name: string; code: string };
};

type Tab = "departments" | "courses" | "professors";

const PAGE_SIZE = 50;

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const [school, setSchool] = useState<School | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [professors, setProfessors] = useState<ProfessorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("departments");
  const [coursesHasMore, setCoursesHasMore] = useState(false);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [profsHasMore, setProfsHasMore] = useState(false);
  const [profsLoading, setProfsLoading] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [schoolRes, deptRes] = await Promise.all([
          fetch(`${API}/schools/${id}`),
          fetch(`${API}/departments?school_id=${id}&limit=200`),
        ]);
        if (schoolRes.ok) setSchool(await schoolRes.json());
        if (deptRes.ok) setDepartments(await deptRes.json());
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  async function loadCourses(offset = 0) {
    setCoursesLoading(true);
    try {
      const res = await fetch(`${API}/courses?school_id=${id}&limit=${PAGE_SIZE}&offset=${offset}`);
      if (res.ok) {
        const data: CourseRow[] = await res.json();
        setCourses((prev) => (offset === 0 ? data : [...prev, ...data]));
        setCoursesHasMore(data.length === PAGE_SIZE);
      }
    } finally {
      setCoursesLoading(false);
    }
  }

  async function loadProfessors(offset = 0) {
    setProfsLoading(true);
    try {
      const res = await fetch(`${API}/professors?school_id=${id}&limit=${PAGE_SIZE}&offset=${offset}`);
      if (res.ok) {
        const data: ProfessorRow[] = await res.json();
        setProfessors((prev) => (offset === 0 ? data : [...prev, ...data]));
        setProfsHasMore(data.length === PAGE_SIZE);
      }
    } finally {
      setProfsLoading(false);
    }
  }

  function handleTabChange(tab: Tab) {
    setActiveTab(tab);
    if (tab === "courses" && courses.length === 0) loadCourses();
    if (tab === "professors" && professors.length === 0) loadProfessors();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl p-6 space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!school) {
    return <div className="mx-auto max-w-4xl p-6"><p className="text-destructive">School not found</p></div>;
  }

  const statCards = [
    { label: "Departments", value: school.departments_count ?? departments.length, tab: "departments" as Tab },
    { label: "Courses", value: school.courses_count ?? 0, tab: "courses" as Tab },
    { label: "Professors", value: school.professors_count ?? 0, tab: "professors" as Tab },
  ];

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6 min-h-[calc(100vh-50px)]">
      <Breadcrumbs items={[
        { label: "Colleges", href: "/colleges" },
        ...(school.college
          ? [{ label: school.college.name, href: `/colleges/${school.college.college_id}` }]
          : []),
        { label: school.name },
      ]} />
      <Card>
        <CardHeader>
          <Badge variant="outline" className="w-fit font-mono">{school.code}</Badge>
          <CardTitle>{school.name}</CardTitle>
          {school.college && (
            <CardDescription>
              <Link href={`/colleges/${school.college.college_id}`} className="hover:underline">
                {school.college.name}
              </Link>
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {school.contact_email && <p>Email: {school.contact_email}</p>}
          {school.contact_phone && <p>Phone: {school.contact_phone}</p>}
          {school.website && (
            <p>
              Website:{" "}
              <span className="font-mono text-muted-foreground">
                {school.website.replace(/^https?:\/\//, "")}
              </span>
            </p>
          )}
        </CardContent>
      </Card>

      {/* At a Glance */}
      <Card>
        <CardHeader>
          <CardTitle>At a Glance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            {statCards.map((item) => (
              <button
                key={item.label}
                type="button"
                className="p-3 rounded-lg bg-muted/50 border transition cursor-pointer hover:border-primary hover:bg-accent/50"
                onClick={() => handleTabChange(item.tab)}
              >
                <p className="text-2xl font-bold">{item.value.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tabbed content */}
      <Card>
        <CardHeader className="pb-0">
          <div className="flex gap-1 border-b">
            {(["departments", "courses", "professors"] as Tab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                className={`px-4 py-2 text-sm font-medium border-b-2 transition capitalize ${
                  activeTab === tab
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => handleTabChange(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {activeTab === "departments" && (
            <>
              {departments.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Code</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {departments.map((d) => (
                      <TableRow key={d.department_id}>
                        <TableCell>
                          <Link href={`/departments/${d.department_id}`} className="font-medium hover:text-primary hover:underline">
                            {d.name}
                          </Link>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{d.code}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">No departments found.</p>
              )}
            </>
          )}

          {activeTab === "courses" && (
            <>
              {coursesLoading && courses.length === 0 ? (
                <div className="space-y-2">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : courses.length > 0 ? (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Department</TableHead>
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
                          <TableCell className="text-sm text-muted-foreground">
                            {c.department ? (
                              <Link href={`/departments/${c.department.department_id}`} className="hover:text-primary hover:underline">
                                {c.department.name}
                              </Link>
                            ) : "—"}
                          </TableCell>
                          <TableCell>{c.credit_hours ?? "—"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {coursesHasMore && (
                    <div className="flex justify-center pt-4">
                      <Button variant="outline" size="sm" disabled={coursesLoading} onClick={() => loadCourses(courses.length)}>
                        {coursesLoading ? "Loading..." : "Load More"}
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No courses found.</p>
              )}
            </>
          )}

          {activeTab === "professors" && (
            <>
              {profsLoading && professors.length === 0 ? (
                <div className="space-y-2">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : professors.length > 0 ? (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Department</TableHead>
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
                          <TableCell className="text-sm text-muted-foreground">
                            {p.department ? (
                              <Link href={`/departments/${p.department.department_id}`} className="hover:text-primary hover:underline">
                                {p.department.name}
                              </Link>
                            ) : "—"}
                          </TableCell>
                          <TableCell className="text-sm">
                            {Array.isArray(p.emails) && p.emails.length > 0 ? p.emails[0] : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {profsHasMore && (
                    <div className="flex justify-center pt-4">
                      <Button variant="outline" size="sm" disabled={profsLoading} onClick={() => loadProfessors(professors.length)}>
                        {profsLoading ? "Loading..." : "Load More"}
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No professors found.</p>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
