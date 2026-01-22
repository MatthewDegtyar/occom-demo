import React from "react";
import { createRoot } from "react-dom/client";

const EDGE_PADDING = 8;

type SpawnTooltipOptions = {
  content: React.ReactNode;
  offsetX?: number;
  offsetY?: number;
};

export function spawnTooltip(target: HTMLElement, options: SpawnTooltipOptions) {
  const { content, offsetX = 0, offsetY = 8 } = options;

  const rect = target.getBoundingClientRect();

  // Use scroll offsets for absolute positioning
  const x = rect.left + window.scrollX + offsetX;
  const y = rect.bottom + window.scrollY + offsetY;

  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);

  const cleanup = () => {
    root.unmount();
    container.remove();
  };

  const onMouseLeave = () => cleanup();
  target.addEventListener("mouseleave", onMouseLeave, { once: true });

  root.render(
    <div
      style={{
        position: "absolute", // changed from fixed
        top: Math.min(document.documentElement.scrollHeight - EDGE_PADDING, y),
        left: Math.max(EDGE_PADDING, x),
        zIndex: 9999,
        pointerEvents: "none",
      }}
      className="bg-neutral-800 text-white text-xs px-2 py-1 rounded shadow"
    >
      {content}
    </div>
  );
}
