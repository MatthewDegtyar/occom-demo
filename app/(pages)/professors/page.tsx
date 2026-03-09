"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE_URL as API } from "@/lib/config";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download } from "lucide-react";

type Professor = {
  professor_id: number;
  name: string;
  title?: string;
  emails?: string[];
  department_id?: number;
  college_id?: number;
  department?: { department_id: number; name: string; code?: string };
  school?: { school_id: number; name: string; code?: string };
  college?: { college_id: number; name: string; abbreviation?: string };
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

  function exportCSV() {
    const header = ["name", "title", "department", "school", "college", "email"];
    const rows = data.map((p) => [
      p.name,
      p.title ?? "",
      p.department?.name ?? "",
      p.school?.name ?? "",
      p.college?.name ?? "",
      Array.isArray(p.emails) && p.emails.length > 0 ? p.emails[0] : "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "professors.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-6 space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Professors</h1>
        {data.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              Showing {data.length} results
            </span>
            <Button variant="outline" size="sm" onClick={exportCSV}>
              <Download className="h-4 w-4 mr-2" /> Export CSV
            </Button>
          </div>
        )}
      </div>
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
                <TableHead>School</TableHead>
                <TableHead>College</TableHead>
                <TableHead>Email</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((p) => (
                <TableRow key={p.professor_id}>
                  <TableCell>
                    <Link href={`/professors/${p.professor_id}`} className="font-medium hover:hover:text-primary hover:underline">
                      {p.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{p.title || "—"}</TableCell>
                  <TableCell>
                    {p.department ? (
                      <Link href={`/departments/${p.department.department_id}`} target="_blank" className="hover:text-primary hover:underline">
                        {p.department.name}
                      </Link>
                    ) : "—"}
                  </TableCell>
                  <TableCell>
                    {p.school ? (
                      <Link href={`/schools/${p.school.school_id}`} target="_blank" className="hover:text-primary hover:underline">
                        {p.school.name}
                      </Link>
                    ) : "—"}
                  </TableCell>
                  <TableCell>
                    {p.college ? (
                      <Link href={`/colleges/${p.college.college_id}`} target="_blank" className="hover:text-primary hover:underline">
                        {p.college.name}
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
    <Suspense fallback={
      <div className="p-6 space-y-4 max-w-7xl mx-auto">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full max-w-sm" />
        <Skeleton className="h-64 w-full" />
      </div>
    }>
      <ProfessorsContent />
    </Suspense>
  );
}
