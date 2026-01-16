"use client";

import { Suspense, useEffect, useState, ReactNode } from "react";
import { useSearchParams } from "next/navigation";

import { API_BASE_URL as API} from "../../../lib/config";

function CourseContent() {
  const searchParams = useSearchParams();
  const file = searchParams.get("file");

  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setLoading(false);
      return;
    }

    const fetchCourse = async () => {
      try {
        const res = await fetch(
          `${API}/course/file/${encodeURIComponent(file)}`
        );
        if (!res.ok) throw new Error("Course not found");

        const data = await res.json();
        const pdfName = file.replace("_combined.json", ".pdf");
        data.pdf_link = `http://127.0.0.1:8000/syllabi/view/${encodeURIComponent(
          pdfName
        )}`;

        setCourse(data);
      } catch (err: any) {
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [file]);

  if (!file) return <div className="p-6">No file specified.</div>;
  if (loading)
    return <div className="p-6 text-gray-600">Loading course...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;
  if (!course) return <div className="p-6">No course data found.</div>;

  const renderValue = (value: any): ReactNode => {
    if (value === null || value === undefined) {
      return <em className="text-gray-400">—</em>;
    }

    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      return <span>{String(value)}</span>;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) return <em className="text-gray-400">Empty</em>;
      return (
        <div className="space-y-1">
          {value.map((v, i) => (
            <div key={i} className="pl-2 border-l border-gray-200">
              {renderValue(v)}
            </div>
          ))}
        </div>
      );
    }

    if (typeof value === "object") {
      return (
        <table className="min-w-full border border-gray-300 text-sm mb-3">
          <tbody>
            {Object.entries(value).map(([k, v]) => (
              <tr key={k} className="border-t border-gray-200 align-top">
                <td className="p-2 font-medium bg-gray-50 w-1/4">{k}</td>
                <td className="p-2">{renderValue(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    }

    return <span>{String(value)}</span>;
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold mb-2">
        {course.course_code || "Untitled Course"}
      </h1>

      {course.pdf_link && (
        <div className="mb-4">
          <a
            href={course.pdf_link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline text-lg font-medium"
          >
            View PDF
          </a>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300 text-sm bg-white">
          <tbody>
            {Object.entries(course).map(([key, value]) => (
              <tr key={key} className="border-t border-gray-200 align-top">
                <td className="p-2 font-semibold bg-gray-50 w-1/4">{key}</td>
                <td className="p-2">{renderValue(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CoursePage() {
  return (
    <Suspense fallback={<div className="p-6">Loading…</div>}>
      <CourseContent />
    </Suspense>
  );
}
