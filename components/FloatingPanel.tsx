"use client";

import { ChevronDown, GripVertical, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Position = { x: number; y: number };

export function clampPanel(position: Position, availableWidth: number, availableHeight: number, width: number, height: number) {
  return {
    x: Math.max(0, Math.min(position.x, availableWidth - width)),
    y: Math.max(0, Math.min(position.y, availableHeight - height)),
  };
}

export default function FloatingPanel({ title, side, children }: {
  title: string;
  side: "left" | "right";
  children: ReactNode;
}) {
  const panel = useRef<HTMLElement>(null);
  const drag = useRef<{ pointer: number; offset: Position } | null>(null);
  const [position, setPosition] = useState<Position>();
  const [collapsed, setCollapsed] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 640px)").matches);
  const [dragging, setDragging] = useState(false);

  function move(next: Position) {
    const element = panel.current;
    const area = element?.parentElement;
    if (!element || !area) return;
    setPosition(clampPanel(next, area.clientWidth, area.clientHeight, element.offsetWidth, element.offsetHeight));
  }

  useEffect(() => {
    const element = panel.current;
    const area = element?.parentElement;
    if (!element || !area) return;

    const observer = new ResizeObserver(() => {
      setPosition((current) => {
        if (!current) return current;
        const next = clampPanel(current, area.clientWidth, area.clientHeight, element.offsetWidth, element.offsetHeight);
        return current.x === next.x && current.y === next.y ? current : next;
      });
    });
    observer.observe(area);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={panel} aria-label={title} data-hide-cursors
      className={`absolute top-3 flex max-h-[calc(100%-1.5rem)] max-w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--chrome)] text-[var(--ink)] shadow-xl focus-within:z-30 ${dragging ? "z-30" : "z-20"} ${side === "left" ? "left-3" : "right-3"} ${collapsed ? "w-auto" : "w-56"}`}
      style={position ? { left: position.x, top: position.y, right: "auto" } : undefined}>
      <header className="flex shrink-0 items-center gap-1 border-b border-[var(--border)] bg-[var(--panel)] p-1.5">
        <button type="button" aria-label={`Move ${title} panel`} title="Drag to move or use arrow keys"
          className="flex min-h-8 flex-1 touch-none cursor-grab select-none items-center gap-1.5 rounded-md px-1.5 text-left text-sm font-semibold hover:bg-[var(--hover)] active:cursor-grabbing"
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            const bounds = panel.current?.getBoundingClientRect();
            if (!bounds) return;
            event.currentTarget.focus();
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = {
              pointer: event.pointerId,
              offset: { x: event.clientX - bounds.left, y: event.clientY - bounds.top },
            };
            setDragging(true);
          }}
          onPointerMove={(event) => {
            if (drag.current?.pointer !== event.pointerId) return;
            const area = panel.current?.parentElement?.getBoundingClientRect();
            if (!area) return;
            move({ x: event.clientX - area.left - drag.current.offset.x, y: event.clientY - area.top - drag.current.offset.y });
          }}
          onLostPointerCapture={() => {
            drag.current = null;
            setDragging(false);
          }}
          onKeyDown={(event) => {
            const direction = {
              ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12],
            }[event.key];
            const element = panel.current;
            if (!direction || !element) return;
            event.preventDefault();
            move({ x: element.offsetLeft + direction[0], y: element.offsetTop + direction[1] });
          }}>
          <GripVertical size={15} className="shrink-0 text-[var(--muted)]" />
          {title}
        </button>
        {position && (
          <button type="button" title="Reset position" aria-label={`Reset ${title} panel position`}
            className="rounded-md p-1.5 hover:bg-[var(--hover)]" onClick={() => setPosition(undefined)}>
            <RotateCcw size={13} />
          </button>
        )}
        <button type="button" title={collapsed ? "Expand" : "Collapse"} aria-label={`${collapsed ? "Expand" : "Collapse"} ${title} panel`}
          aria-expanded={!collapsed} className="rounded-md p-1.5 hover:bg-[var(--hover)]" onClick={() => setCollapsed((value) => !value)}>
          <ChevronDown size={15} className={collapsed ? "" : "rotate-180"} />
        </button>
      </header>
      <div hidden={collapsed} className="min-h-0 overflow-y-auto overscroll-contain">{children}</div>
    </section>
  );
}
