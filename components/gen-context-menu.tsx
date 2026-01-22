import * as DropdownMenu from "@radix-ui/react-dropdown-menu"
import { createRoot } from "react-dom/client"
import React from "react"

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
    <DropdownMenu.Root open onOpenChange={(open) => !open && cleanup()}>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          style={{
            position: "fixed",
            top: y,
            left: x,
            zIndex: 9999,
          }}
          className="min-w-[180px] rounded-md border bg-white shadow-lg p-2"
          sideOffset={0}
        >
          {options.items.map((item, i) => (
            <DropdownMenu.Item
              key={i}
              disabled={item.disabled}
              onSelect={() => {
                item.onSelect?.()
                cleanup()
              }}
              className={`
                text-sm rounded cursor-pointer
                focus:outline-none
                data-disabled:opacity-50
                ${item.className || ""}
              `}
            >
              {item.element}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
