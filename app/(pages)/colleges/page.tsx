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
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, X, Download } from "lucide-react";

type College = {
  college_id: number;
  name: string;
  city: string | null;
  state: string | null;
  website: string | null;
};

function CollegesContent() {
  const [data, setData] = useState<College[]>([]);
  const [search, setSearch] = useState("");
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [allStates, setAllStates] = useState<string[]>([]);
  const [stateOpen, setStateOpen] = useState(false);
  const [cityFilter, setCityFilter] = useState("");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const limit = 50;

  useEffect(() => {
    fetch(`${API}/colleges/states`).then(r => r.json()).then(setAllStates);
  }, []);

  async function load(reset = false) {
    setLoading(true);
    const o = reset ? 0 : offset;
    const params = new URLSearchParams({ limit: String(limit), offset: String(o) });
    if (search) params.set("search", search);
    selectedStates.forEach(s => params.append("state", s));
    if (cityFilter) params.set("city", cityFilter);
    const res = await fetch(`${API}/colleges?${params}`);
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

  function toggleState(s: string) {
    setSelectedStates(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );
  }

  function exportCSV() {
    const header = ["name", "city", "state", "website"];
    const rows = data.map((c) => [
      c.name,
      c.city ?? "",
      c.state ?? "",
      c.website ?? "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "colleges.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-6 space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Universities</h1>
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
      <div className="flex gap-2 items-center">
        <Input
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="max-w-sm"
        />
        <Popover open={stateOpen} onOpenChange={setStateOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="min-w-[160px] justify-between">
              {selectedStates.length === 0 ? (
                <span className="text-muted-foreground">Filter by state</span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                    {selectedStates.length}
                  </Badge>
                  <span className="text-sm">
                    {selectedStates.length === 1 ? "state" : "states"}
                  </span>
                </span>
              )}
              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[220px] p-0" align="start">
            <Command>
              <CommandInput placeholder="Search states..." />
              <div className="flex items-center gap-1 px-2 py-1.5 border-b">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs flex-1"
                  onClick={() => setSelectedStates([...allStates])}
                >
                  Select All
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs flex-1"
                  onClick={() => setSelectedStates([])}
                >
                  Clear All
                </Button>
              </div>
              <CommandList className="max-h-[260px]">
                <CommandEmpty>No states found.</CommandEmpty>
                <CommandGroup>
                  {allStates.map(s => (
                    <CommandItem
                      key={s}
                      value={s}
                      onSelect={() => toggleState(s)}
                      className="cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedStates.includes(s)}
                        className="mr-2"
                      />
                      {s}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        {selectedStates.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => setSelectedStates([])}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
        <Input
          placeholder="Filter by city..."
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="max-w-[200px]"
        />
        <Button onClick={handleSearch}>Search</Button>
      </div>

      {data.length === 0 && !loading && <p className="text-muted-foreground">No colleges found.</p>}

      {data.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>City</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Website</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((c) => (
                <TableRow key={c.college_id}>
                  <TableCell>
                    <Link href={`/colleges/${c.college_id}`} className="font-medium hover:hover:text-primary hover:underline">
                      {c.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{c.city || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{c.state || "—"}</TableCell>
                  <TableCell className="text-sm">
                    {c.website ? (
                      <a href={c.website} target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:underline">
                        {c.website}
                      </a>
                    ) : "—"}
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
      <CollegesContent />
    </Suspense>
  );
}
