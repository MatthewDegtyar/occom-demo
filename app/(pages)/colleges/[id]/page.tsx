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
import { ExternalLink } from "lucide-react";

/* =========================
   Types
========================= */

export type School = {
  school_id: number;
  name: string;
  code: string | null;
  college_id: number;
  created_at: string | null;
  updated_at: string | null;
};

export type College = {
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

  // Add the schools array
  schools?: School[];
};

type YearlyCompletions = {
  year: number;
  undergrad: number;
  graduate: number;
  doctoral: number;
};

type DegreeCount = {
  degree: string;
  count: number;
};

type YearlyTopDegrees = {
  year: number;
  degrees: DegreeCount[];
};

/* =========================
   Deterministic Mock Helpers
========================= */

function seededRandom(seed: number) {
  return Math.abs(Math.sin(seed * 9999)) % 1;
}

function getOnlinePercentage(collegeId: number) {
  return Math.floor(15 + seededRandom(collegeId + 3) * 65);
}

/* =========================
   Degree Completion Trends
========================= */

function generateHistoricalCompletions(collegeId: number): YearlyCompletions[] {
  const base = 1500 + seededRandom(collegeId) * 8000;
  const growth = 0.02 + seededRandom(collegeId + 1) * 0.04;

  return Array.from({ length: 5 }).map((_, i) => {
    const year = 2019 + i;
    const factor = Math.pow(1 + growth, i);

    return {
      year,
      undergrad: Math.floor(base * factor),
      graduate: Math.floor(base * 0.42 * factor),
      doctoral: Math.floor(base * 0.11 * factor),
    };
  });
}

/* =========================
   IPEDS-Style TOP 5 Degrees
========================= */

const REAL_DEGREES = [
  "Business Administration and Management",
  "Psychology",
  "Biology / Biological Sciences",
  "Computer Science",
  "Registered Nursing / Nursing",
  "Criminal Justice / Law Enforcement",
  "Mechanical Engineering",
  "Economics",
  "Political Science and Government",
  "English Language and Literature",
  "Public Health",
  "Education, General",
];

function generateTopDegreesByYear(collegeId: number): YearlyTopDegrees[] {
  return Array.from({ length: 5 }).map((_, yearIndex) => {
    const year = 2019 + yearIndex;

    // deterministic shuffle
    const shuffled = [...REAL_DEGREES].sort(
      (a, b) =>
        seededRandom(collegeId + year + a.length) -
        seededRandom(collegeId + year + b.length)
    );

    const top5 = shuffled.slice(0, 5);

    return {
      year,
      degrees: top5.map((degree, i) => ({
        degree,
        count: Math.floor(
          120 + seededRandom(collegeId + yearIndex * 10 + i) * 900
        ),
      })),
    };
  });
}

/* =========================
   Page Component
========================= */
import { API_BASE_URL as API } from "@/lib/config";

export default function CollegePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [college, setCollege] = useState<College | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API}/colleges/${id}`);
        const json = await res.json();

        console.log(json);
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
    return <p className="p-6 text-center text-muted-foreground">Loading…</p>;
  }

  if (!college) {
    return (
      <p className="p-6 text-center text-red-500 font-semibold">
        College not found.
      </p>
    );
  }

  /* =========================
     Mock Data
  ========================= */

  const onlinePct = getOnlinePercentage(college.college_id);
  const historicals = generateHistoricalCompletions(college.college_id);
  const topDegrees = generateTopDegreesByYear(college.college_id);

  /* =========================
     Render
  ========================= */

  return (
    <div className="max-w-3xl mx-auto p-8 space-y-8">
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

      {/* Institutional Characteristics */}
      <Card>
        <CardHeader>
          <CardTitle>Institutional Characteristics</CardTitle>
          <CardDescription>IPEDS summary</CardDescription>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <p>
            <strong>Online Enrollment:</strong> {onlinePct}%
          </p>
          <p>
            <strong>Delivery Model:</strong>{" "}
            {onlinePct > 60
              ? "Primarily Online"
              : onlinePct > 30
              ? "Hybrid"
              : "Primarily In-Person"}
          </p>
        </CardContent>
      </Card>

      {college.schools && college.schools.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Schools</CardTitle>
            <CardDescription>Schools within this college</CardDescription>
          </CardHeader>

          <CardContent className="space-y-2 text-sm">
            {college.schools.map(
              (school: {
                school_id: number;
                name: string;
                code?: string | null;
              }) => (
                <div
                  key={school.school_id}
                  className="flex justify-between items-center"
                >
                  <span>{school.name}</span>
                  {school.code && (
                    <Badge variant="outline">{school.code}</Badge>
                  )}
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}

      {/* Degree Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Degree Completions (5-Year)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {historicals.map((h) => (
            <div key={h.year} className="flex justify-between">
              <span>{h.year}</span>
              <span>
                UG: {h.undergrad.toLocaleString()} · GR:{" "}
                {h.graduate.toLocaleString()} · DR:{" "}
                {h.doctoral.toLocaleString()}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* TOP 5 DEGREES PER YEAR */}
      <Card>
        <CardHeader>
          <CardTitle>Top 5 Degrees by Completions (IPEDS)</CardTitle>
          <CardDescription>Degree programs</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {topDegrees.map((y) => (
            <div key={y.year}>
              <p className="font-semibold text-sm mb-2">{y.year}</p>
              <div className="flex flex-wrap gap-2">
                {y.degrees.map((d) => (
                  <Badge key={d.degree} variant="secondary">
                    {d.degree}: {d.count.toLocaleString()}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
