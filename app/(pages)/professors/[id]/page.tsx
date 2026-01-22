"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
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

type Professor = {
  professor_id: number;
  name: string;
  title?: string;
  bio?: string;
  emails?: string[];
  picture_url?: string;
  phone_numbers?: string[];
  office_location?: string;
  profile_url?: string;
  resume_url?: string;
  linkedin_url?: string;
  research_interests?: string[];
  publications?: string[];
  department?: {
    department_id: number;
    name: string;
    code: string;
  };
  college?: {
    college_id: number;
    name: string;
    abbreviation?: string;
  };
};

import { API_BASE_URL as API} from "@/lib/config";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const [professor, setProfessor] = useState<Professor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProfessor() {
      try {
        const res = await fetch(
          `${API}/professors/${id}`
        );

        if (!res.ok) {
          throw new Error("Professor not found");
        }

        const data = await res.json();
        console.log(data);
        setProfessor(data);
      } catch (err) {
        setError("Failed to load professor");
      } finally {
        setLoading(false);
      }
    }

    fetchProfessor();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl p-6 space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (error || !professor) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl p-6 space-y-6 min-h-[calc(100vh-50px)]">
      <Card>
        <CardHeader className="flex flex-row w-full items-end">
          {professor?.picture_url && (
            <img className="size-50 rounded-md object-cover" src={`${professor?.picture_url}`} />
          )}
          <div className="flex flex-col h-50 justify-between">
            <div>
              <CardTitle>{professor.name}</CardTitle>
              {professor.title && (
                <CardDescription>{professor.title}</CardDescription>
              )}

              <div className="flex gap-3">
                {professor.department && (
                  <Badge variant="secondary">{professor.department.name}</Badge>
                )}
                {professor.college && (
                  <Badge variant="outline">{professor.college.name}</Badge>
                )}
              </div>
            </div>
            {(professor.emails?.length || professor.phone_numbers?.length) && (
              <>
                <div className="space-y-1 text-sm">
                  {professor.emails?.map((e) => (
                    <div key={e}>
                      <p className="text-primary">{e}</p>
                    </div>
                  ))}

                  {professor.phone_numbers?.map((p) => (
                    <div key={p}>{p}</div>
                  ))}

                  {professor.office_location && (
                    <div>{professor.office_location}</div>
                  )}
                </div>
              </>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {professor.bio && (
            <>
              <Separator />
              <p className="text-sm font-medium mb-2">Bio</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {professor.bio}
              </p>
            </>
          )}

          {Array.isArray(professor.research_interests) &&
            professor.research_interests.length > 0 && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-2">Research Interests</p>
                  <div className="flex flex-wrap gap-2">
                    {professor.research_interests.map((r, i) => (
                      <Badge key={i} variant="secondary">
                        <span className="text-wrap">{r}</span>
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}

          {(professor.profile_url ||
            professor.resume_url ||
            professor.linkedin_url) && (
            <>
              <Separator />
              <div className="flex gap-4 text-sm">
                {professor.profile_url && (
                  <a
                    href={professor.profile_url}
                    target="_blank"
                    className="text-primary hover:underline"
                  >
                    View Profile
                  </a>
                )}
                {professor.resume_url && (
                  <a
                    href={professor.resume_url}
                    target="_blank"
                    className="text-primary hover:underline"
                  >
                    Resume
                  </a>
                )}
                {professor.linkedin_url && (
                  <a
                    href={professor.linkedin_url}
                    target="_blank"
                    className="text-primary hover:underline"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
