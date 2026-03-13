"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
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

type CvSection = {
  heading: string;
  items: Array<{ text: string; year?: string | null }>;
};

type Professor = {
  professor_id: number;
  name: string;
  title?: string;
  bio?: string;
  emails?: string[];
  picture_url?: string;
  phone_numbers?: Array<{ type: string; number: string }>;
  office_location?: string;
  profile_url?: string;
  resume_url?: string;
  linkedin_url?: string;
  personal_website?: string[];
  research_interests?: string[];
  publications?: string[];
  cv_data?: CvSection[] | Record<string, string[]>;
  h_index?: number;
  works_count?: number;
  cited_by_count?: number;
  openalex_id?: string;
  department?: {
    department_id: number;
    name: string;
    code: string;
  };
  school?: {
    school_id: number;
    name: string;
    code?: string;
  };
  college?: {
    college_id: number;
    name: string;
    abbreviation?: string;
  };
};

type Match = {
  id: number;
  course_id: number;
  course_code: string;
  course_title: string;
  department?: string;
  composite_score: number;
  source_reliability: string;
  information_accuracy: number;
  is_verified: boolean;
};

import { API_BASE_URL as API } from "@/lib/config";

function normalizeCvData(
  data: CvSection[] | Record<string, string[]>
): CvSection[] {
  if (Array.isArray(data)) return data;
  // Dict format: { "education": ["item1", ...], "awards": [...] }
  return Object.entries(data).map(([key, items]) => ({
    heading: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " "),
    items: items.map((text) => ({ text })),
  }));
}

function splitResearchInterests(interests: string[]): string[] {
  return interests
    .flatMap((r) => r.split(/[;]/))
    .map((r) => r.trim())
    .filter(Boolean);
}

function splitPublications(pubs: string[]): string[] {
  return pubs.flatMap((pub) => {
    if (pub.length < 300) return [pub];
    // Split on ". YYYY " or ". YYYY." or " YYYY." — handles both year formats
    const parts = pub.split(/(?:\.\s+(?=(?:19|20)\d{2}[\s.])|\s+(?=(?:19|20)\d{2}\.))/);
    return parts.length > 1 ? parts.map((p) => p.trim()).filter(Boolean) : [pub];
  });
}

function CollapsibleList({
  items,
  limit = 5,
  renderItem,
}: {
  items: string[];
  limit?: number;
  renderItem: (item: string, i: number) => React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, limit);
  return (
    <>
      <ul className="space-y-1.5">
        {visible.map((item, i) => renderItem(item, i))}
      </ul>
      {items.length > limit && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-sm hover:text-primary hover:underline mt-2"
        >
          {expanded ? "Show less" : `Show all ${items.length} items`}
        </button>
      )}
    </>
  );
}

function CvDataSections({
  data,
}: {
  data: CvSection[] | Record<string, string[]>;
}) {
  const sections = normalizeCvData(data);
  if (sections.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Curriculum Vitae</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {sections.map((section, i) => {
          const texts = section.items.map((item) =>
            typeof item === "string" ? item : item.text
          );
          if (texts.length === 0) return null;
          return (
            <div key={i}>
              <p className="text-sm font-medium mb-2">{section.heading}</p>
              <CollapsibleList
                items={texts}
                renderItem={(text, j) => (
                  <li
                    key={j}
                    className="text-sm text-muted-foreground leading-relaxed"
                  >
                    {text}
                  </li>
                )}
              />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function PublicationsSection({ publications }: { publications: string[] }) {
  const items = splitPublications(publications);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          Publications{" "}
          <span className="text-sm font-normal text-muted-foreground">
            ({items.length})
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CollapsibleList
          items={items}
          renderItem={(pub, i) => (
            <li
              key={i}
              className="text-sm text-muted-foreground leading-relaxed py-2 border-b last:border-0"
            >
              <span className="text-xs font-medium text-muted-foreground/60 mr-2 select-none">
                {i + 1}.
              </span>
              {pub}
            </li>
          )}
        />
      </CardContent>
    </Card>
  );
}

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const [professor, setProfessor] = useState<Professor | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [profRes, matchRes] = await Promise.all([
          fetch(`${API}/professors/${id}`),
          fetch(`${API}/matching/by-professor/${id}`),
        ]);

        if (!profRes.ok) throw new Error("Professor not found");
        setProfessor(await profRes.json());
        if (matchRes.ok) setMatches(await matchRes.json());
      } catch {
        setError("Failed to load professor");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl p-6 space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (error || !professor) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  const hasContact =
    professor.emails?.length ||
    professor.phone_numbers?.some((p) => p.number && p.number !== "nan") ||
    professor.office_location;

  return (
    <div className="mx-auto max-w-5xl p-6 space-y-6 min-h-[calc(100vh-50px)]">
      <Breadcrumbs items={[
        { label: "Professors", href: "/professors" },
        { label: professor.name },
      ]} />

      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex gap-4 items-end">
            {professor?.picture_url && (
              <img
                className="size-50 shrink-0 rounded-md object-cover"
                src={`${professor?.picture_url}`}
              />
            )}
            <div className="min-w-0 flex-1">
              <CardTitle className="truncate">{professor.name}</CardTitle>
              {professor.title && (
                <CardDescription className="text-base font-medium line-clamp-2">
                  {professor.title}
                </CardDescription>
              )}

              <div className="flex flex-wrap gap-2 mt-2">
                {professor.department && (
                  <Link href={`/departments/${professor.department.department_id}`}>
                    <Badge variant="secondary" className="cursor-pointer hover:bg-accent">
                      {professor.department.name}
                    </Badge>
                  </Link>
                )}
                {professor.school && (
                  <Link href={`/schools/${professor.school.school_id}`}>
                    <Badge variant="outline" className="cursor-pointer hover:bg-accent">
                      {professor.school.name}
                    </Badge>
                  </Link>
                )}
                {professor.college && (
                  <Link href={`/colleges/${professor.college.college_id}`}>
                    <Badge variant="outline" className="cursor-pointer hover:bg-accent">
                      {professor.college.name}
                    </Badge>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Contact Info — grouped section */}
          {hasContact && (
            <>
              <div className="rounded-lg border p-4 space-y-1 text-sm">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                  Contact
                </p>
                {professor.emails?.map((e) => (
                  <div key={e}>
                    <a
                      href={`mailto:${e}`}
                      className="hover:text-primary hover:underline"
                    >
                      {e}
                    </a>
                  </div>
                ))}

                {professor.phone_numbers
                  ?.filter((p) => p.number && p.number !== "nan")
                  .map((p, i) => (
                    <div key={i}>{p.number}</div>
                  ))}

                {professor.office_location && (
                  <div className="text-muted-foreground">
                    {professor.office_location}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Bio */}
          {professor.bio && (
            <>
              <Separator />
              <p className="text-sm font-medium mb-2">Bio</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {professor.bio}
              </p>
            </>
          )}

          {/* Research Interests */}
          {Array.isArray(professor.research_interests) &&
            professor.research_interests.length > 0 && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-2">
                    Research Interests
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {splitResearchInterests(professor.research_interests).map((r, i) => (
                      <Badge key={i} variant="secondary">
                        {r}
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}

          {/* External Links */}
          {professor.profile_url && (
            <>
              <Separator />
              <div className="flex flex-wrap gap-4 text-sm">
                <a
                  href={professor.profile_url}
                  target="_blank"
                  className="hover:text-primary hover:underline"
                >
                  View Profile
                </a>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Research Metrics */}
      {(professor.h_index != null || professor.works_count != null || professor.cited_by_count != null) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Research Metrics</CardTitle>
            {professor.openalex_id && (
              <CardDescription>
                Source:{" "}
                <a
                  href={`https://openalex.org/authors/${professor.openalex_id}`}
                  target="_blank"
                  className="hover:text-primary hover:underline"
                >
                  OpenAlex
                </a>
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              {professor.h_index != null && (
                <div className="rounded-lg border p-4">
                  <p className="text-2xl font-bold">{professor.h_index}</p>
                  <p className="text-xs text-muted-foreground mt-1">h-index</p>
                </div>
              )}
              {professor.works_count != null && (
                <div className="rounded-lg border p-4">
                  <p className="text-2xl font-bold">{professor.works_count.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Publications</p>
                </div>
              )}
              {professor.cited_by_count != null && (
                <div className="rounded-lg border p-4">
                  <p className="text-2xl font-bold">{professor.cited_by_count.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Citations</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* CV Data sections */}
      {professor.cv_data && <CvDataSections data={professor.cv_data} />}

      {/* Publications */}
      {Array.isArray(professor.publications) &&
        professor.publications.length > 0 && (
          <PublicationsSection publications={professor.publications} />
        )}

      {/* Matched Courses — moved up with count */}
      {matches.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Matched Courses{" "}
              <span className="text-sm font-normal text-muted-foreground">
                ({matches.length})
              </span>
            </CardTitle>
            <CardDescription>
              Courses matched to this professor by the matching pipeline
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Confidence</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matches.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-mono text-sm">
                      {m.course_code}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/courses/${m.course_id}`}
                        className="font-medium hover:hover:text-primary hover:underline"
                      >
                        {m.course_title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {m.department || "—"}
                    </TableCell>
                    <TableCell>
                      <MatchConfidenceBadge score={m.composite_score} isVerified={m.is_verified} />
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
