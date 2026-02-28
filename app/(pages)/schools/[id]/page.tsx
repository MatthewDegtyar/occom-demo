"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { API_BASE_URL as API } from "@/lib/config";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type School = {
  school_id: number;
  name: string;
  code: string;
  website?: string;
  contact_email?: string;
  contact_phone?: string;
  college?: { college_id: number; name: string };
};

type Department = {
  department_id: number;
  name: string;
  code: string;
};

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const [school, setSchool] = useState<School | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [schoolRes, deptRes] = await Promise.all([
          fetch(`${API}/schools/${id}`),
          fetch(`${API}/departments?school_id=${id}&limit=200`),
        ]);
        if (schoolRes.ok) setSchool(await schoolRes.json());
        if (deptRes.ok) setDepartments(await deptRes.json());
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl p-6 space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!school) {
    return <div className="mx-auto max-w-4xl p-6"><p className="text-destructive">School not found</p></div>;
  }

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6 min-h-[calc(100vh-50px)]">
      <Card>
        <CardHeader>
          <Badge variant="outline" className="w-fit font-mono">{school.code}</Badge>
          <CardTitle>{school.name}</CardTitle>
          {school.college && (
            <CardDescription>
              <Link href={`/colleges/${school.college.college_id}`} className="hover:underline">
                {school.college.name}
              </Link>
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {school.contact_email && <p>Email: {school.contact_email}</p>}
          {school.contact_phone && <p>Phone: {school.contact_phone}</p>}
          {school.website && (
            <a href={school.website} target="_blank" className="text-primary hover:underline">
              Website
            </a>
          )}
        </CardContent>
      </Card>

      {departments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Departments ({departments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Code</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.map((d) => (
                  <TableRow key={d.department_id}>
                    <TableCell>
                      <Link href={`/departments/${d.department_id}`} className="text-primary hover:underline font-medium">
                        {d.name}
                      </Link>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{d.code}</TableCell>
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
