import { Archive } from "lucide-react";

/**
 * Fixed bar marking this deployment as an archived portfolio demo.
 * Sits above the nav, which is offset by `top-8` to make room for it.
 */
export default function ArchivedBanner() {
  return (
    <div
      role="note"
      style={{ zIndex: 10000 }}
      className="fixed top-0 left-0 w-full h-8 flex items-center justify-center gap-2 bg-amber-300 text-amber-950 px-4 text-xs font-medium tracking-wide border-b border-amber-500/40"
    >
      <Archive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">
        Archived demo — sample data, not a live service. Search is limited to one
        example query.
      </span>
    </div>
  );
}
