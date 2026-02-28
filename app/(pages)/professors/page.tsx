"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE_URL as API } from "@/lib/config";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Professor = {
  professor_id: number;
  name: string;
  title?: string;
  emails?: string[];
  department_id?: number;
  college_id?: number;
  department?: { name: string };
  college?: { name: string };
};

function ProfessorsContent() {
  const [data, setData] = useState<Professor[]>([]);
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const limit = 50;

  async function load(reset = false) {
    setLoading(true);
    const o = reset ? 0 : offset;
    const params = new URLSearchParams({ limit: String(limit), offset: String(o) });
    if (search) params.set("search", search);
    const res = await fetch(`${API}/professors?${params}`);
    const json = await res.json();
    if (reset) {
      setData(json);
      setOffset(json.length);
    } else {
      setData((prev) => [...prev, ...json]);
      setOffset(o + json.length);
    }
    setHasMore(json.length === limit);
    setLoading(false);
  }

  useEffect(() => {
    load(true);
  }, []);

  function handleSearch() {
    load(true);
  }

  return (
    <div className="p-6 space-y-4 max-w-7xl mx-auto">
      <h1 className="text-3xl font-semibold">Professors</h1>
      <div className="flex gap-2">
        <Input
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="max-w-sm"
        />
        <Button onClick={handleSearch}>Search</Button>
      </div>

      {data.length === 0 && !loading && <p className="text-muted-foreground">No professors found.</p>}

      {data.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>College</TableHead>
                <TableHead>Email</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((p) => (
                <TableRow key={p.professor_id}>
                  <TableCell>
                    <Link href={`/professors/${p.professor_id}`} className="text-primary hover:underline font-medium">
                      {p.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{p.title || "—"}</TableCell>
                  <TableCell>{p.department?.name || "—"}</TableCell>
                  <TableCell>{p.college?.name || "—"}</TableCell>
                  <TableCell className="text-sm">
                    {Array.isArray(p.emails) && p.emails.length > 0 ? p.emails[0] : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {hasMore && (
        <Button variant="outline" onClick={() => load(false)} disabled={loading}>
          {loading ? "Loading..." : "Load More"}
        </Button>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <ProfessorsContent />
    </Suspense>
  );
}
