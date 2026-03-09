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
import { ExternalLink } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";

type Textbook = {
  title: string;
  isbn_13?: string;
  isbn_10?: string;
  asin?: string;
  edition?: string;
  publisher?: string;
  publication_year?: number;
  format?: string | null;
  print_length?: number;
  item_weight?: number;
  dimensions?: string;
  list_price?: number | null;
  amazon_price?: number | null;
  work_id?: string | null;
  created_at?: string | null;
  contributors?: string[];
  url?: string;
};

type TextbookEdition = Textbook & {
  edition_label: string;
};

const EDITION_ORDER = [
  "First",
  "Second",
  "Third",
  "Fourth",
  "Fifth",
  "Sixth",
  "Seventh",
  "Eighth",
];

function generateFakeEditions(base: Textbook, count = 2): TextbookEdition[] {
  const foundIndex = base.edition
    ? EDITION_ORDER.findIndex(
        e => e.toLowerCase() === base.edition!.toLowerCase()
      )
    : -1;

  const safeIndex =
    foundIndex >= 0 ? foundIndex : EDITION_ORDER.length - 1;

  return Array.from({ length: count }).map((_, i) => {
    const editionIndex = Math.max(safeIndex - (i + 1), 0);

    return {
      edition_label: `${EDITION_ORDER[editionIndex]} Edition`,
      title: base.title,
      edition: EDITION_ORDER[editionIndex],
      publisher: base.publisher,
      publication_year: (base.publication_year ?? 2024) - (i + 1) * 3,
      isbn_13: `978${Math.floor(
        1_000_000_000 + Math.random() * 9_000_000_000
      )}`,
      isbn_10: `${Math.floor(
        1_000_000_000 + Math.random() * 9_000_000_000
      )}`,
      print_length: Math.max(
        (base.print_length ?? 800) - (i + 1) * 80,
        200
      ),
      item_weight: Math.max(
        (base.item_weight ?? 2.3) - (i + 1) * 0.15,
        0.5
      ),
      dimensions: base.dimensions,
      contributors: base.contributors,
      url: base.url,
    };
  });
}

import { API_BASE_URL as API} from "@/lib/config";

export default function TextbookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [textbook, setTextbook] = useState<Textbook | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API}/textbooks/${id}`);
        const json: Textbook = await res.json();
        setTextbook(json);
      } catch {
        setTextbook(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return <p className="p-6 text-center text-muted-foreground">Loading…</p>;
  }

  if (!textbook) {
    return (
      <p className="p-6 text-center text-destructive font-semibold">
        Textbook not found.
      </p>
    );
  }

  const fakeEditions = generateFakeEditions(textbook, 2);

  return (
    <div className="max-w-3xl mx-auto p-8 space-y-8">
      <Breadcrumbs items={[
        { label: "Textbooks" },
        { label: textbook.title },
      ]} />
      <Card>
        <CardHeader>
          <CardTitle>{textbook.title}</CardTitle>
          <CardDescription>
            {textbook.publisher}
            {textbook.publication_year
              ? ` · ${textbook.publication_year}`
              : ""}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-2 text-sm">
          {textbook.edition && (
            <p>
              <strong>Edition:</strong> {textbook.edition}
            </p>
          )}
          {textbook.isbn_13 && (
            <p>
              <strong>ISBN-13:</strong> {textbook.isbn_13}
            </p>
          )}
          {textbook.print_length && (
            <p>
              <strong>Pages:</strong> {textbook.print_length}
            </p>
          )}
          {textbook.item_weight && (
            <p>
              <strong>Weight:</strong> {textbook.item_weight} lbs
            </p>
          )}
          {textbook.dimensions && (
            <p>
              <strong>Dimensions:</strong> {textbook.dimensions}
            </p>
          )}
          {textbook.contributors && (
            <p>
              <strong>Authors:</strong>{" "}
              {textbook.contributors.join(", ")}
            </p>
          )}
          {textbook.url && (
            <>
              <Separator />
              <Button variant="outline" asChild>
                <a
                  href={textbook.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on Amazon
                  <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Other Editions</CardTitle>
          <CardDescription>
            Generated historical editions
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 text-sm">
          {fakeEditions.map(ed => (
            <div key={ed.edition_label} className="border rounded-lg p-3">
              <p>
                <strong>{ed.edition_label}</strong>{" "}
                ({ed.publication_year})
              </p>
              <p>
                <strong>ISBN-13:</strong> {ed.isbn_13}
              </p>
              <p>
                <strong>Pages:</strong> {ed.print_length}
              </p>
              {ed.contributors && (
                <p>
                  <strong>Authors:</strong>{" "}
                  {ed.contributors.join(", ")}
                </p>
              )}
              {ed.url && (
                <Button variant="link" asChild className="px-0">
                  <a
                    href={ed.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Edition
                  </a>
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
