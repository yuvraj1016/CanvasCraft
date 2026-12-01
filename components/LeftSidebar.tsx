"use client";

import FloatingPanel from "./FloatingPanel";
import Image from "next/image";
import { Ellipsis, EyeOff, Lock } from "lucide-react";

import type { LayerSettings } from "@/lib/board-layers";
import { getShapeInfo } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";

type Props = {
  allShapes: [string, Readonly<Record<string, unknown>>][];
  settings: Readonly<Record<string, LayerSettings>>;
  selectedIds: string[];
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: LayerSettings) => void;
  onMove: (id: string, direction: number) => void;
};

export default function LeftSidebar({ allShapes, settings, selectedIds, onSelect, onUpdate, onMove }: Props) {
  return (
    <FloatingPanel title="Layers" side="left">
      {allShapes.length === 0 && <p className="px-3 py-4 text-xs text-[var(--muted)]">No layers yet.</p>}
      <ul className="space-y-1 p-2">
        {allShapes.map(([id, shape], index) => {
          const info = getShapeInfo(String(shape.type));
          const layer = settings[id];
          const name = layer?.name || info.name;

          return (
            <li key={id} className="flex items-center gap-1">
              <button type="button" aria-pressed={selectedIds.includes(id)} disabled={layer?.locked || layer?.hidden}
                onClick={() => onSelect(id)}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-[var(--hover)] aria-pressed:bg-primary-green aria-pressed:text-[#15241f] disabled:opacity-60">
                <Image src={info.icon} alt="" width={16} height={16} />
                <span className="truncate">{name}</span>
                {layer?.locked && <Lock size={12} aria-hidden />}
                {layer?.hidden && <EyeOff size={12} aria-hidden />}
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger aria-label={`Options for ${name}`} className="rounded-md p-1.5 hover:bg-[var(--hover)]">
                  <Ellipsis size={16} />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="border-primary-grey-100 bg-primary-black text-[var(--ink)]">
                  <DropdownMenuItem onSelect={() => {
                    const next = window.prompt("Layer name", name);
                    if (next !== null) onUpdate(id, { name: next.trim().slice(0, 60) });
                  }}>Rename</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onUpdate(id, { locked: !layer?.locked })}>
                    {layer?.locked ? "Unlock" : "Lock"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onUpdate(id, { hidden: !layer?.hidden })}>
                    {layer?.hidden ? "Show" : "Hide"}
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled={index === 0} onSelect={() => onMove(id, 1)}>Move up</DropdownMenuItem>
                  <DropdownMenuItem disabled={index === allShapes.length - 1} onSelect={() => onMove(id, -1)}>Move down</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          );
        })}
      </ul>
    </FloatingPanel>
  );
}
