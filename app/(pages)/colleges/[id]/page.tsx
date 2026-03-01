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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink } from "lucide-react";
import Link from "next/link";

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

import { API_BASE_URL as API } from "@/lib/config";

type Tab = "schools" | "departments";

export default function CollegePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [college, setCollege] = useState<CollegeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("schools");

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
    {
      label: "Departments",
      value: college.departments_count,
      tab: "departments" as Tab,
    },
    { label: "Professors", value: college.professors_count, tab: null },
    { label: "Courses", value: college.courses_count, tab: null },
  ];

  return (
    <div className="max-w-3xl mx-auto p-8 space-y-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-muted-foreground">
        <Link href="/colleges" className="hover:underline">
          Colleges
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{college.name}</span>
      </nav>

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
                className={`p-3 rounded-lg bg-gray-50 border transition ${
                  item.tab
                    ? "cursor-pointer hover:border-primary hover:bg-gray-100"
                    : "cursor-default"
                }`}
                onClick={() => item.tab && setActiveTab(item.tab)}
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

      {/* Tabbed Schools/Departments */}
      <Card>
        <CardHeader className="pb-0">
          <div className="flex gap-1 border-b">
            <button
              type="button"
              className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
                activeTab === "schools"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("schools")}
            >
              Schools ({college.schools?.length || 0})
            </button>
            <button
              type="button"
              className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
                activeTab === "departments"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("departments")}
            >
              Departments ({college.departments?.length || 0})
            </button>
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
                      className="flex justify-between items-center p-2 rounded hover:bg-gray-50 transition"
                    >
                      <span className="hover:text-blue-600">{school.name}</span>
                      {school.code && (
                        <Badge variant="outline">{school.code}</Badge>
                      )}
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
                      className="flex justify-between items-center p-2 rounded hover:bg-gray-50 transition"
                    >
                      <span className="hover:text-blue-600">{dept.name}</span>
                      {dept.code && (
                        <Badge variant="outline">{dept.code}</Badge>
                      )}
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
        </CardContent>
      </Card>
    </div>
  );
}
