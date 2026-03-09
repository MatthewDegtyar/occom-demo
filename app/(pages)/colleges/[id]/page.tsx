"use client";

import { use, useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type School = {
  school_id: number;
  name: string;
  code: string | null;
  college_id: number;
  created_at: string | null;
  updated_at: string | null;
};

export type Department = {
  department_id: number;
  name: string;
  code: string | null;
  school_id: number;
  college_id: number;
  created_at: string | null;
  updated_at: string | null;
};

export type CollegeDetail = {
  college_id: number;
  name: string;
  abbreviation: string | null;
  location: string | null;
  website: string | null;
  contact_email: string | null;
  phone: string | null;
  addr: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string | null;
  updated_at: string | null;
  schools: School[];
  departments: Department[];
  schools_count: number;
  departments_count: number;
  professors_count: number;
  courses_count: number;
};

type CourseRow = {
  course_id: number;
  course_code: string;
  course_title: string;
  credit_hours?: number;
  department?: { department_id: number; name: string; code: string };
  school?: { school_id: number; name: string; code: string };
};

type ProfessorRow = {
  professor_id: number;
  name: string;
  title?: string;
  emails?: string[];
  department?: { department_id: number; name: string; code: string };
  school?: { school_id: number; name: string; code: string };
};

import { API_BASE_URL as API } from "@/lib/config";

type Tab = "schools" | "departments" | "courses" | "professors";

const PAGE_SIZE = 50;

export default function CollegePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [college, setCollege] = useState<CollegeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("schools");
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [coursesHasMore, setCoursesHasMore] = useState(false);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [professors, setProfessors] = useState<ProfessorRow[]>([]);
  const [profsHasMore, setProfsHasMore] = useState(false);
  const [profsLoading, setProfsLoading] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API}/colleges/${id}`);
        const json = await res.json();
        setCollege(json);
      } catch (err) {
        console.error("Failed to load college:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function loadCourses(offset = 0) {
    setCoursesLoading(true);
    try {
      const res = await fetch(`${API}/courses?college_id=${id}&limit=${PAGE_SIZE}&offset=${offset}`);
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
      const res = await fetch(`${API}/professors?college_id=${id}&limit=${PAGE_SIZE}&offset=${offset}`);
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
      <div className="max-w-3xl mx-auto p-8 space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!college || "error" in college) {
    return (
      <p className="p-6 text-center text-destructive font-semibold">
        College not found.
      </p>
    );
  }

  const statCards = [
    { label: "Schools", value: college.schools_count, tab: "schools" as Tab },
    { label: "Departments", value: college.departments_count, tab: "departments" as Tab },
    { label: "Professors", value: college.professors_count, tab: "professors" as Tab },
    { label: "Courses", value: college.courses_count, tab: "courses" as Tab },
  ];

  return (
    <div className="max-w-3xl mx-auto p-8 space-y-8">
      <Breadcrumbs items={[
        { label: "Colleges", href: "/colleges" },
        { label: college.name },
      ]} />

      {/* College Info */}
      <Card>
        <CardHeader>
          <CardTitle>{college.abbreviation || college.name}</CardTitle>
          <CardDescription>
            {college.city}, {college.state}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 text-sm">
          <div>
            <p>
              <strong>Address:</strong> {college.addr || "N/A"}
            </p>
            <p>
              <strong>ZIP:</strong> {college.zip || "N/A"}
            </p>
          </div>

          <Separator />

          <div>
            <p>
              <strong>Email:</strong> {college.contact_email || "N/A"}
            </p>
            <p>
              <strong>Phone:</strong> {college.phone || "N/A"}
            </p>
          </div>

          {college.website && (
            <>
              <Separator />
              <Button variant="outline" asChild>
                <a
                  href={college.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit Website <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* At a Glance — clickable stats */}
      <Card>
        <CardHeader>
          <CardTitle>At a Glance</CardTitle>
          <CardDescription>Aggregate counts from database</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {statCards.map((item) => (
              <button
                key={item.label}
                type="button"
                className="p-3 rounded-lg bg-muted/50 border transition cursor-pointer hover:border-primary hover:bg-accent/50"
                onClick={() => handleTabChange(item.tab)}
              >
                <p className="text-2xl font-bold">
                  {item.value.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {item.label}
                </p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tabbed content */}
      <Card>
        <CardHeader className="pb-0">
          <div className="flex gap-1 border-b">
            {(["schools", "departments", "courses", "professors"] as Tab[]).map((tab) => (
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
          {activeTab === "schools" && (
            <>
              {college.schools && college.schools.length > 0 ? (
                <div className="space-y-2 text-sm">
                  {college.schools.map((school) => (
                    <Link
                      key={school.school_id}
                      href={`/schools/${school.school_id}`}
                      className="flex items-center p-2 rounded hover:bg-muted/50 transition"
                    >
                      <span className="hover:text-primary">{school.name}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No schools found for this college.
                </p>
              )}
            </>
          )}

          {activeTab === "departments" && (
            <>
              {college.departments && college.departments.length > 0 ? (
                <div className="space-y-2 text-sm">
                  {college.departments.map((dept) => (
                    <Link
                      key={dept.department_id}
                      href={`/departments/${dept.department_id}`}
                      className="flex items-center p-2 rounded hover:bg-muted/50 transition"
                    >
                      <span className="hover:text-primary">{dept.name}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No departments found for this college.
                </p>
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
                        <TableHead>School</TableHead>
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
                            {c.school ? (
                              <Link href={`/schools/${c.school.school_id}`} className="hover:text-primary hover:underline">
                                {c.school.name}
                              </Link>
                            ) : "—"}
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
                <p className="text-sm text-muted-foreground">No courses found for this college.</p>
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
                        <TableHead>School</TableHead>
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
                          <TableCell className="text-sm text-muted-foreground">
                            {p.school ? (
                              <Link href={`/schools/${p.school.school_id}`} className="hover:text-primary hover:underline">
                                {p.school.name}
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
                <p className="text-sm text-muted-foreground">No professors found for this college.</p>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
