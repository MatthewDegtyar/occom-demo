"use client";

import { useEffect, useState, use } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

type Professor = {
  name: string;
  profile_url?: string;
  image_url?: string;
  contact_info?: string[];
  metadata?: {
    titles?: string[];
    bio?: string;
    emails?: string[];
    phones?: { type: string; number: string }[];
    degrees?: string[];
    research_interests?: string[];
    research_programs?: string[];
    courses?: string[];
    cv_url?: string | null;
  };
  school?: string;
};

type ProfessorAnalytics = {
  cache_score: number;
  citation_connections: number;
  past_textbooks: { title: string; year: number }[];
  is_reviewer: boolean;
  connected_to_partner: boolean;
};

import professors from "@/.temp_data/merged_instructors.json";

function seededNumber(seed: string, min: number, max: number) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h << 5) - h + seed.charCodeAt(i);
    h |= 0;
  }
  const r = Math.abs(Math.sin(h)) % 1;
  return Math.floor(min + r * (max - min + 1));
}

function generateAnalytics(name: string): ProfessorAnalytics {
  const cache_score = seededNumber(name, 55, 98);
  const citation_connections = seededNumber(name + "cites", 5, 240);
  const hasBooks = seededNumber(name + "books", 0, 1) === 1;
  const past_textbooks = hasBooks
    ? Array.from({
        length: seededNumber(name, 1, 3),
      }).map((_, i) => ({
        title: `Advanced Topics in ${name.split(" ")[0]} Studies Vol. ${i + 1}`,
        year: seededNumber(name + i, 2008, 2022),
      }))
    : [];
  const is_reviewer = seededNumber(name + "review", 0, 4) === 0;
  const connected_to_partner =
    !is_reviewer &&
    past_textbooks.length === 0 &&
    seededNumber(name + "net", 0, 1) === 1;
  return {
    cache_score,
    citation_connections,
    past_textbooks,
    is_reviewer,
    connected_to_partner,
  };
}

const connections = 20 + Math.floor(Math.random() * (400 - 20 + 1));

import { API_BASE_URL as API} from "@/lib/config";

export default function ProfessorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const decodedName = decodeURIComponent(id);

  const [professor, setProfessor] = useState<Professor | null>(null);

  useEffect(() => {
    const match = (professors as Professor[]).find(
      (p) => p.name.toLowerCase() === decodedName.toLowerCase()
    );
    setProfessor(match || null);
  }, [decodedName]);

  if (!professor) {
    return (
      <p className="p-6 text-center text-destructive font-semibold">
        Professor not found.
      </p>
    );
  }

  const analytics = generateAnalytics(professor.name);

  return (
    <div className="max-w-3xl mx-auto p-8 space-y-8">
      <Card>
        <CardHeader>
          <div className="flex gap-6 items-start">
            {professor.image_url && (
              <img
                src={professor.image_url}
                alt={professor.name}
                className="w-32 h-32 object-cover rounded-xl"
              />
            )}
            <div>
              <CardTitle>{professor.name}</CardTitle>
              <CardDescription>
                {professor.metadata?.titles?.join(", ")}
              </CardDescription>
              {professor.school && (
                <p className="text-sm text-muted-foreground">
                  {professor.school}
                </p>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 text-sm">
          {professor.metadata?.bio && (
            <>
              <Separator />
              <p>{professor.metadata.bio}</p>
            </>
          )}

          {professor.contact_info?.length && (
            <>
              <Separator />
              <ul className="list-disc ml-5">
                {professor.contact_info.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </>
          )}

          {professor.metadata?.emails?.length && (
            <>
              <Separator />
              <p>
                <strong>Email:</strong>{" "}
                {professor.metadata.emails.map((e, i) => (
                  <a
                    key={i}
                    href={`mailto:${e}`}
                    className="hover:text-primary hover:underline mr-2"
                  >
                    {e}
                  </a>
                ))}
              </p>
            </>
          )}

          {professor.metadata?.phones?.length && (
            <>
              <Separator />
              <ul className="list-disc ml-5">
                {professor.metadata.phones.map((p, i) => (
                  <li key={i}>
                    {p.type}: {p.number}
                  </li>
                ))}
              </ul>
            </>
          )}

          {professor.metadata?.research_programs?.length && (
            <>
              <Separator />
              <p>
                <strong>Research Programs:</strong>{" "}
                {professor.metadata.research_programs.join(", ")}
              </p>
              <p>
                <strong>Connections:</strong> {connections}
              </p>
            </>
          )}

          <Separator />

          <p>
            <strong>Cache Score:</strong> {analytics.cache_score}
          </p>

          {analytics.past_textbooks.length > 0 && (
            <p>
              <strong>Past Textbooks:</strong>{" "}
              {analytics.past_textbooks
                .map((b) => `${b.title} (${b.year})`)
                .join(", ")}
            </p>
          )}
          {/**
          <p>
            <strong>Reviewer:</strong>{" "}
            {analytics.is_reviewer
              ? "Yes"
              : "No"}
          </p>
 */}
          {!analytics.is_reviewer && analytics.past_textbooks.length === 0 && (
            <p>
              <strong>Network Connection:</strong>{" "}
              {analytics.connected_to_partner
                ? "Closely connected to partner faculty"
                : "No known connections"}
            </p>
          )}

          {professor.metadata?.cv_url && (
            <>
              <Separator />
              <Button variant="outline" asChild>
                <a
                  href={professor.metadata.cv_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View CV
                  <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </Button>
            </>
          )}

          {professor.profile_url && (
            <>
              <Separator />
              <Button variant="outline" asChild>
                <a
                  href={professor.profile_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Faculty Profile
                  <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
