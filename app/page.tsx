"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Page() {
  const [value, setValue] = useState("");
  const [s, setS] = useState(0.35);
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    router.push(`/search/${value}?s=${s}`);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 bg-white px-6 py-6 rounded-2xl shadow-sm"
      >
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search…"
          className="px-4 min-w-[300px] py-2 rounded-xl bg-neutral-100 border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-black/20 text-sm"
        />

        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-neutral-600">
            Sensitivity
          </label>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={s}
              onChange={(e) => setS(parseFloat(e.target.value))}
              className="w-full"
            />

            <input
              type="number"
              min="0"
              max="1"
              step="0.01"
              value={s}
              onChange={(e) =>
                setS(Math.min(1, Math.max(0, parseFloat(e.target.value) || 0)))
              }
              className="w-20 px-2 py-1 rounded-md bg-neutral-100 border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-black/20"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2 rounded-xl bg-black text-white text-sm hover:bg-black/80 transition"
        >
          Go
        </button>
      </form>
    </div>
  );
}
