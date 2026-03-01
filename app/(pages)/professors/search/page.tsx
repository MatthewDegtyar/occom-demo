"use client";

import { useRouter } from "next/navigation";
import { SearchCard } from "@/components/search-card";

export default function Page() {
  const router = useRouter();

  return (
    <div className="min-h-[calc(100vh-50px)] flex items-center justify-center bg-linear-to-t from-neutral-100 to-white">
      <SearchCard
        title="Professor Search"
        description="Find professors by expertise or research area"
        placeholder="e.g., Machine Learning, Organic Chemistry, Critical Theory"
        buttonLabel="Search Professors"
        onSubmit={(query, sensitivity) => {
          router.push(
            `/professors/search/${encodeURIComponent(query)}?s=${sensitivity}`
          );
        }}
      />
    </div>
  );
}
