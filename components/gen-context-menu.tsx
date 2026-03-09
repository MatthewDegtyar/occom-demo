"use client"

import { createRoot } from "react-dom/client"
import React, { useRef, useEffect } from "react"

const EDGE_PADDING = 20

function clampPosition(x: number, y: number) {
  const { innerWidth, innerHeight } = window
  return {
    x: Math.max(EDGE_PADDING, Math.min(x, innerWidth - EDGE_PADDING)),
    y: Math.max(EDGE_PADDING, Math.min(y, innerHeight - EDGE_PADDING)),
  }
}

export type SpawnContextMenuOptions = {
  items: {
    element: React.ReactNode
    onSelect?: () => void
    className?: string
    disabled?: boolean
  }[]
}

function ContextMenuContent({
  items,
  x,
  y,
  onClose,
}: {
  items: SpawnContextMenuOptions["items"]
  x: number
  y: number
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    // Delay so the originating right-click event doesn't immediately trigger dismissal
    const id = setTimeout(() => document.addEventListener("pointerdown", handler, true), 0)
    return () => {
      clearTimeout(id)
      document.removeEventListener("pointerdown", handler, true)
    }
  }, [onClose])

  return (
    <div
      ref={ref}
      style={{ position: "fixed", top: y, left: x, zIndex: 9999 }}
      className="min-w-[180px] rounded-md border bg-popover shadow-lg p-1"
    >
      {items.map((item, i) => (
        <div
          key={i}
          onClick={() => {
            if (!item.disabled) {
              item.onSelect?.()
              onClose()
            }
          }}
          className={`cursor-pointer text-sm rounded px-1 hover:bg-accent ${item.disabled ? "opacity-50 cursor-not-allowed" : ""} ${item.className || ""}`}
        >
          {item.element}
        </div>
      ))}
    </div>
  )
}

export function spawnContextMenu(
  e: React.MouseEvent,
  options: SpawnContextMenuOptions
) {
  e.preventDefault()

  const { x, y } = clampPosition(e.clientX, e.clientY)

  const container = document.createElement("div")
  document.body.appendChild(container)
  const root = createRoot(container)

  const cleanup = () => {
    root.unmount()
    container.remove()
  }

  root.render(
    <ContextMenuContent
      items={options.items}
      x={x}
      y={y}
      onClose={cleanup}
    />
  )
}
