"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import Link from "next/link";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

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
};

import { API_BASE_URL as API} from "../../../lib/config";

function CollegesContent() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<College[] | null>(null);

  const paramsObj = useMemo(() => {
    const o: Record<string, string> = {};
    searchParams.forEach((value, key) => (o[key] = value));
    return o;
  }, [searchParams]);

  const queryString = new URLSearchParams(paramsObj).toString();

  useEffect(() => {
    async function load() {
      const res = await fetch(`${API}/colleges?${queryString}`);
      const json = await res.json();
      setData(json);
    }
    load();
  }, [queryString]);

  const barChartData = useMemo(() => {
    if (!data) return null;
    const counts: Record<string, number> = {};
    data.forEach((c) => {
      if (!c.state) return;
      counts[c.state] = (counts[c.state] || 0) + 1;
    });
    return {
      labels: Object.keys(counts),
      datasets: [
        {
          label: "Colleges Per State",
          data: Object.values(counts),
          backgroundColor: "rgba(56, 132, 255, 0.6)",
        },
      ],
    };
  }, [data]);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-semibold">College Search Results</h1>

      <div className="p-4 bg-gray-50 rounded-lg text-sm border">
        Query Params:
        <pre>{JSON.stringify(paramsObj, null, 2)}</pre>
      </div>

      {!data && <p>Loading…</p>}
      {data && data.length === 0 && <p>No results found.</p>}

      {data && data.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-xl font-medium">
            Found {data.length} college{data.length !== 1 ? "s" : ""}
          </h2>

          {barChartData && (
            <div className="p-4 bg-white rounded-xl shadow border">
              <h3 className="font-semibold mb-3">Distribution by State</h3>
              <Bar data={barChartData} />
            </div>
          )}

          <ul className="space-y-4">
            {data.map((c) => (
              <li
                key={c.college_id}
                className="p-4 bg-white rounded-xl shadow border hover:bg-gray-50 transition"
              >
                <Link
                  href={`/colleges/${c.college_id}`}
                  className="block space-y-1"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-lg hover:text-blue-600">
                      {c.name}
                    </h3>
                    <span className="text-sm text-gray-500">
                      ID: {c.college_id}
                    </span>
                  </div>

                  <p className="text-gray-700">
                    {c.city}, {c.state}
                  </p>

                  {c.addr && (
                    <p className="text-gray-500">{c.addr}</p>
                  )}

                  {c.website && (
                    <span className="text-blue-600 text-sm underline">
                      {c.website}
                    </span>
                  )}

                  <div className="text-xs text-gray-400">
                    Created: {c.created_at || "N/A"}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <CollegesContent />
    </Suspense>
  );
}
