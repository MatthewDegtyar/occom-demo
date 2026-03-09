"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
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
import { ExternalLink } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";

export type CourseSection = {
  section_id: number;
  course_id: number;
  section_code: string | null;
  semester: string | null;
  term_year: number | null;
  instruction_mode: string | null;
  credit_hours: number | null;
  file_url: string | null;
  description: string | null;
  learning_objectives: string | null;
  readings: string | null;
  enrollment: number | null;
  capacity: number | null;
  class_size: number | null;
  created_at: string | null;
  updated_at: string | null;
  course?: { course_id: number; course_code: string; course_title: string; department?: { department_id: number; name: string } };
  professor?: { professor_id: number; name: string };
};

import { API_BASE_URL as API} from "@/lib/config";

export default function CourseSectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [section, setSection] = useState<CourseSection | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("loading")
    async function load() {
      try {
        const res = await fetch(`${API}/course_sections/${id}`);
        const json = await res.json();
        setSection(json);
        console.log(json)
      } catch (err) {
        console.error("Failed to load course section:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading)
    return <p className="p-6 text-center text-muted-foreground">Loading…</p>;

  if (!section)
    return (
      <p className="p-6 text-center text-destructive font-semibold">
        Course section not found.
      </p>
    );

  return (
    <div className="max-w-3xl mx-auto p-8 space-y-8">
      <Breadcrumbs items={[
        { label: "Courses", href: "/courses" },
        ...(section.course ? [{ label: section.course.course_title, href: `/courses/${section.course_id}` }] : []),
        { label: `Section ${section.section_code || section.section_id}` },
      ]} />
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>
            Section {section.section_id}{" "}
            {section.section_code && (
              <Badge variant="secondary" className="ml-2">
                {section.section_code}
              </Badge>
            )}
          </CardTitle>

          <CardDescription>
            <Link href={`/courses/${section.course_id}`} className="hover:text-primary hover:underline">
              {section.course?.course_title || `Course #${section.course_id}`}
            </Link>
            {" — "}{section.semester} {section.term_year}
            {section.professor && (
              <> | Professor: <Link href={`/professors/${section.professor.professor_id}`} className="hover:text-primary hover:underline">
                {section.professor.name}
              </Link></>
            )}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 text-sm">
          <div>
            <p>
              <strong>Instruction Mode:</strong> {section.instruction_mode || "N/A"}
            </p>
            <p>
              <strong>Credit Hours:</strong> {section.credit_hours ?? "N/A"}
            </p>
          </div>

          <Separator />

          <div className="space-y-2">
            <strong>Description</strong>
            <p className="whitespace-pre-wrap">
              {section.description || "No description provided."}
            </p>
          </div>

          <Separator />

          <div className="space-y-2">
            <strong>Learning Objectives</strong>
            <p className="whitespace-pre-wrap">
              {section.learning_objectives || "No learning objectives provided."}
            </p>
          </div>

          <Separator />

          <div className="space-y-2">
            <strong>Readings</strong>
            <p className="whitespace-pre-wrap">
              {section.readings || "No readings provided."}
            </p>
          </div>

          <Separator />

          <div>
            <p>
              <strong>Enrollment:</strong> {section.enrollment ?? "N/A"}
            </p>
            <p>
              <strong>Capacity:</strong> {section.capacity ?? "N/A"}
            </p>
            <p>
              <strong>Class Size:</strong> {section.class_size ?? "N/A"}
            </p>
          </div>

          {section.file_url && (
            <>
              <Separator />
              <Button variant="outline" asChild>
                <a href={`https://cdn.theoccom.com/${section.file_url}`} target="_blank">
                  View Syllabus <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
