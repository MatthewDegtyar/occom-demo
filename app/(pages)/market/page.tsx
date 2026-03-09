"use client";

import { useRouter } from "next/navigation";
import { SearchCard } from "@/components/search-card";

export default function Page() {
  const router = useRouter();

  return (
    <div className="min-h-[calc(100vh-50px)] flex items-center justify-center bg-linear-to-t from-neutral-100 to-white">
      <SearchCard
        title="Market Search"
        description="Discover textbook markets by searching course topics"
        placeholder="e.g., Introduction to Psychology, Risk Analysis, Human Behavior"
        buttonLabel="Search Courses"
        showFacultyFilter
        onSubmit={(query, sensitivity, pm) => {
          const pmParam = pm != null && pm >= 0 ? `&pm=${pm}` : "";
          router.push(
            `/market/search/${encodeURIComponent(query)}?s=${sensitivity}${pmParam}`
          );
        }}
      />
    </div>
  );
}
