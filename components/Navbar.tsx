"use client";

import BrandMark from "@/components/BrandMark";
import Image from "next/image";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { Check, Eraser, Grid2X2, Magnet, Link2, LogOut, Redo2, Undo2 } from "lucide-react";

import { useCanRedo, useCanUndo, useRedo, useUndo } from "@/liveblocks.config";
import { navElements } from "@/constants";
import { ActiveElement, NavbarProps } from "@/types/type";

import { Button } from "./ui/button";
import ThemeSwitcher from "./ThemeSwitcher";
import BoardDrafts from "./BoardDrafts";
import ShapesMenu from "./ShapesMenu";
import ActiveUsers from "./users/ActiveUsers";
import { NewThread } from "./comments/NewThread";

const Navbar = ({ activeElement, imageInputRef, handleImageUpload, handleActiveElement, showGrid, onToggleGrid, snapEnabled, onToggleSnap, zoom, onZoom, onFit }: NavbarProps & {
  showGrid: boolean;
  onToggleGrid: () => void;
  snapEnabled: boolean;
  onToggleSnap: () => void;
  zoom: number;
  onZoom: (factor: number) => void;
  onFit: () => void;
}) => {
  const undo = useUndo();
  const redo = useRedo();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const [copied, setCopied] = useState(false);
  const copyBoardLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      window.prompt("Copy this board link", window.location.href);
    }
  };
  const isActive = (value: string | ActiveElement[]) =>
    (activeElement && activeElement.value === value) ||
    (Array.isArray(value) && value.some((val) => val?.value === activeElement?.value));

  return (
    <nav aria-label="Board controls" className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--border)] bg-[var(--chrome)] px-3 py-2 text-[var(--ink)] sm:px-5">
      <div className="mr-auto flex items-center gap-2 font-semibold tracking-tight">
        <BrandMark size={28} />
        <span>CanvasCraft</span>
      </div>
      <ul aria-label="Drawing tools" className="order-last flex w-full gap-1 overflow-x-auto sm:justify-center rounded-lg bg-[var(--hover)] p-1 md:order-none md:mr-auto md:w-auto">
        <li className="mr-1 flex gap-1 border-r border-[var(--border)] pr-2">
          <Button type="button" variant="ghost" size="icon" className="h-9 w-9 hover:bg-[var(--hover)]"
            aria-label="Undo" title="Undo" disabled={!canUndo} onClick={undo}>
            <Undo2 size={18} aria-hidden />
          </Button>
          <Button type="button" variant="ghost" size="icon" className="h-9 w-9 hover:bg-[var(--hover)]"
            aria-label="Redo" title="Redo" disabled={!canRedo} onClick={redo}>
            <Redo2 size={18} aria-hidden />
          </Button>
        </li>
        <li>
          <Button type="button" variant="ghost" size="icon"
            className="h-9 w-9 hover:bg-[var(--hover)] aria-pressed:bg-primary-green aria-pressed:text-black"
            aria-label="Gridlines" aria-pressed={showGrid}
            title={showGrid ? "Hide gridlines" : "Show gridlines"} onClick={onToggleGrid}>
            <Grid2X2 size={18} aria-hidden />
          </Button>
        </li>
        <li>
          <Button type="button" variant="ghost" size="icon"
            className="h-9 w-9 hover:bg-[var(--hover)] aria-pressed:bg-primary-green aria-pressed:text-black"
            aria-label="Snap to grid" title="Snap to grid" aria-pressed={snapEnabled} onClick={onToggleSnap}>
            <Magnet size={18} aria-hidden />
          </Button>
        </li>
        {navElements.map((item) => {
          const value = item.value;
          const active = isActive(value);
          const label = value === "reset" ? "Clear board" : item.name;
          const toolButton = typeof value === "string" && (
            <Button
              type="button" variant="ghost" size="icon" aria-label={label} title={label}
              className="h-9 w-9" onClick={() => handleActiveElement({ ...item, value })}
            >
              {value === "reset" ? <Eraser size={19} /> : (
                <Image src={item.icon} alt="" width={19} height={19} className={active ? "invert" : ""} />
              )}
            </Button>
          );
          return (
            <li key={item.name} className={`rounded-md ${active ? "bg-primary-green text-black" : "hover:bg-[var(--hover)]"}`}>
              {Array.isArray(value) ? (
                <ShapesMenu icon={item.icon} items={value} activeElement={activeElement}
                  imageInputRef={imageInputRef} handleActiveElement={handleActiveElement}
                  handleImageUpload={handleImageUpload} />
              ) : value === "comments" ? <NewThread>{toolButton || null}</NewThread> : toolButton}
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
        <div role="group" aria-label="Zoom controls" className="flex items-center gap-1">
          <button type="button" className="board-action" aria-label="Zoom out" onClick={() => onZoom(1 / 1.25)}>−</button>
          <span className="min-w-9 text-center tabular-nums" aria-label="Zoom level">{Math.round(zoom * 100)}%</span>
          <button type="button" className="board-action" aria-label="Zoom in" onClick={() => onZoom(1.25)}>+</button>
          <button type="button" className="board-action" title="Fit to content" aria-label="Fit to content" onClick={onFit}>Fit</button>
        </div>
        <BoardDrafts />
        <ThemeSwitcher />
        <button type="button" className="board-action board-action-primary" onClick={copyBoardLink}
          onBlur={() => setCopied(false)} aria-live="polite">
          {copied ? <Check size={15} /> : <Link2 size={15} />}{copied ? "Copied" : "Copy link"}
        </button>
      </div>
      <div className="hidden lg:block"><ActiveUsers /></div>
      <button type="button" aria-label="Sign out" title="Sign out" className="board-action"
        onClick={() => signOut({ redirectTo: window.location.href })}><LogOut size={16} /></button>
    </nav>
  );
};

export default Navbar;
