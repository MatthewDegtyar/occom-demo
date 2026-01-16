"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { API_BASE_URL as API} from "../../../lib/config";

function InstructorContent() {
  const searchParams = useSearchParams();
  const school = searchParams.get("school");
  const name = searchParams.get("name");

  const [instructorData, setInstructorData] = useState<any>(null);
  const [cvSections, setCvSections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const flattenObject = (obj: any, prefix = ""): Record<string, string> => {
    if (!obj || typeof obj !== "object") return {};
    return Object.keys(obj).reduce((acc: Record<string, string>, key) => {
      const value = obj[key];
      const cleanKey = prefix ? `${prefix}_${key}` : key;

      if (Array.isArray(value)) {
        acc[cleanKey] = value
          .map((v) => (typeof v === "object" ? JSON.stringify(v) : String(v)))
          .join("; ");
      } else if (value && typeof value === "object") {
        Object.assign(acc, flattenObject(value, cleanKey));
      } else {
        acc[cleanKey] = value == null ? "" : String(value);
      }
      return acc;
    }, {});
  };

  useEffect(() => {
    const fetchInstructor = async () => {
      if (!school || !name) {
        setLoading(false);
        return;
      }

      try {
        const url = `${API}/professors/search?school=${encodeURIComponent(
          school
        )}&name=${encodeURIComponent(name)}`;

        const res = await fetch(url);
        const data = await res.json();

        const { _cv, ...main } = data;
        setInstructorData(flattenObject(main));
        setCvSections(_cv?.sections || []);
      } catch (err) {
        console.error("Error fetching instructor:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchInstructor();
  }, [school, name]);

  if (loading) return <p>Loading instructor...</p>;
  if (!instructorData)
    return <p>No data found for {decodeURIComponent(name || "")}.</p>;

  const entries = Object.entries(instructorData);
  const imageUrl = instructorData.image_url;

  return (
    <section className="p-6 space-y-10">
      <div>
        <h1 className="text-2xl font-bold mb-2">
          {decodeURIComponent(name || "")}
        </h1>
        {imageUrl && (
          <img
            src={imageUrl}
            alt={name || "Instructor photo"}
            className="w-40 h-40 object-cover rounded-lg shadow-md border mb-4"
          />
        )}
      </div>

      <div className="overflow-x-auto">
        <h2 className="text-xl font-semibold mb-2">Instructor Info</h2>
        <table className="min-w-full border-collapse border border-gray-300 bg-neutral-100 rounded-lg shadow-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border border-gray-300 px-4 py-2 text-left w-1/3">
                Field
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left">
                Value
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map(([key, value]) => (
              <tr key={key} className="hover:bg-gray-50 align-top">
                <td className="border border-gray-300 px-4 py-2 font-medium capitalize">
                  {key.replace(/_/g, " ")}
                </td>
                <td className="border border-gray-300 px-4 py-2 break-words whitespace-pre-wrap text-sm">
                  {value === "" ? "-" : String(value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {cvSections.length > 0 && (
        <div className="space-y-10">
          <h2 className="text-xl font-semibold">Curriculum Vitae</h2>

          {cvSections.map((section, idx) => (
            <div
              key={idx}
              className="border rounded-lg p-4 bg-gray-50 shadow-sm"
            >
              <h3 className="text-lg font-bold mb-3">{section.heading}</h3>
              <ul className="space-y-3">
                {section.items.map((item: any, i: number) => (
                  <li key={i} className="border-b border-gray-200 pb-3">
                    <p className="text-sm font-medium mb-1">{item.text}</p>
                    <div className="text-xs text-gray-600 space-y-1">
                      {item.year && <p>Year: {item.year}</p>}
                      {item.associated_data?.institution && (
                        <p>Institution: {item.associated_data.institution}</p>
                      )}
                      {item.associated_data?.degree && (
                        <p>Degree: {item.associated_data.degree}</p>
                      )}
                      {item.associated_data?.publisher && (
                        <p>Publisher: {item.associated_data.publisher}</p>
                      )}
                      {item.associated_data?.journal && (
                        <p>Journal: {item.associated_data.journal}</p>
                      )}
                      {item.associated_data?.role && (
                        <p>Role: {item.associated_data.role}</p>
                      )}
                      {Array.isArray(item.associated_data?.coauthors) &&
                        item.associated_data.coauthors.length > 0 && (
                          <p>
                            Coauthors:{" "}
                            {item.associated_data.coauthors.join(", ")}
                          </p>
                        )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function InstructorPage() {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <InstructorContent />
    </Suspense>
  );
}
