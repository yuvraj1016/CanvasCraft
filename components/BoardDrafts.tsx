"use client";

import { FolderOpen, Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { isBoardId } from "@/constants";
import { useHistory, useMutation, useSelf, useStorage, useThreads } from "@/liveblocks.config";

type Draft = { board: string; savedAt: number; name?: string };
const draftLimit = 3;

function readDrafts(key: string, limit = draftLimit): Draft[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((draft): draft is Draft =>
      draft && (draft.board === "" || isBoardId(draft.board)) && Number.isFinite(draft.savedAt) &&
      (draft.name === undefined || typeof draft.name === "string")
    ).slice(0, limit);
  } catch {
    return [];
  }
}

const recentLimit = 10;

function currentBoard() {
  return new URLSearchParams(window.location.search).get("board") ?? "";
}

function boardLabel(board: string, name?: string) {
  return name || (board ? `Board ${board.slice(0, 8)}` : "Original board");
}

const boardUrl = (board: string) => board ? `/?board=${board}` : "/";

export default function BoardDrafts() {
  const router = useRouter();
  const userId = useSelf((user) => user.id);
  const history = useHistory();
  const name = useStorage((storage) => storage.boardDetails.name);
  const rename = useMutation(({ storage }, value: string) => {
    storage.get("boardDetails").set("name", value);
  }, []);
  const hasShapes = useStorage((storage) => Object.keys(storage.canvasObjects).length > 0);
  const removed = useStorage((storage) => storage.removedCommentIds);
  const { threads } = useThreads();
  const hasContent = hasShapes || threads.some((thread) =>
    thread.comments.some((comment) => comment.body && !removed[comment.id])
  );
  const key = `canvascraft:drafts:${userId}`;
  const recentKey = `canvascraft:recent:${userId}`;
  const [recent, setRecent] = useState<Draft[]>([]);
  useEffect(() => {
    if (!userId || !hasContent) return;
    const board = currentBoard();
    const entry = { board, savedAt: Date.now(), name };
    const latest = [entry, ...readDrafts(recentKey, recentLimit).filter((item) => item.board !== board)];
    try {
      localStorage.setItem(recentKey, JSON.stringify(latest.slice(0, recentLimit)));
    } catch {
      // The board still works when browser storage is unavailable.
    }
  }, [userId, hasContent, name, recentKey]);
  const dialog = useRef<HTMLDialogElement>(null);
  const renameDialog = useRef<HTMLDialogElement>(null);
  const [boardNameInput, setBoardNameInput] = useState("");
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [destination, setDestination] = useState<string>();
  const [replacement, setReplacement] = useState("");
  const [error, setError] = useState(false);
  const [showEmptyMessage, setShowEmptyMessage] = useState(false);
  useEffect(() => {
    if (!showEmptyMessage) return;
    const timeout = window.setTimeout(() => setShowEmptyMessage(false), 6000);
    return () => window.clearTimeout(timeout);
  }, [showEmptyMessage]);

  function open(next?: string) {
    const entries = readDrafts(recentKey, recentLimit);
    setRecent(entries);
    setDrafts(readDrafts(key).map((draft) => {
      const visit = entries.find((entry) => entry.board === draft.board);
      return visit ? { ...draft, name: visit.name } : draft;
    }));
    setDestination(next);
    setReplacement("");
    setError(false);
    dialog.current?.showModal();
  }

  function navigate(next: string) {
    dialog.current?.close();
    router.push(boardUrl(next));
  }

  function leave(next: string) {
    if (next === currentBoard()) {
      dialog.current?.close();
    } else if (hasContent) {
      open(next);
    } else {
      navigate(next);
    }
  }

  function writeDrafts(next: Draft[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setDrafts(next);
      setError(false);
      return true;
    } catch {
      setError(true);
      return false;
    }
  }

  const existing = drafts.some((draft) => draft.board === (typeof window === "undefined" ? undefined : currentBoard()));
  const full = drafts.length >= draftLimit && !existing;

  function save() {
    if (destination === undefined || !hasContent || (full && !replacement)) return;
    const current = currentBoard();
    const keep = drafts.filter((draft, index) => draft.board !== current && (!full || String(index + 1) !== replacement));
    if (writeDrafts([{ board: current, savedAt: Date.now(), name }, ...keep].slice(0, draftLimit))) navigate(destination);
  }

  return (
    <>
      <button type="button" title="Rename board" aria-label={`Rename board${name ? `: ${name}` : ""}`}
        className="board-action max-w-48" onClick={() => {
          setBoardNameInput(name);
          renameDialog.current?.showModal();
        }}>
        <Pencil size={14} className="shrink-0" />
        <span className="truncate">{name || "Untitled board"}</span>
      </button>
      <button type="button" title="New board" aria-label="New board" className="board-action"
        onClick={() => {
          setShowEmptyMessage(!hasContent);
          if (hasContent) leave(crypto.randomUUID());
        }}>
        <Plus size={16} /><span className="hidden lg:inline">New board</span>
      </button>
      <button type="button" title="Drafts and recent boards" aria-label="Drafts and recent boards" className="board-action" onClick={() => open()}>
        <FolderOpen size={16} /><span className="hidden lg:inline">Drafts</span>
      </button>
      <div role="status" className="absolute left-1/2 top-24 z-40 w-max max-w-[90vw] -translate-x-1/2">
        {showEmptyMessage && !hasContent && (
          <div className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--chrome)] px-4 py-2 text-sm text-[var(--ink)] shadow-lg">
            <span>You’re already looking for a new board? We haven’t even drawn together.</span>
            <button type="button" aria-label="Dismiss message" className="text-lg text-[var(--muted)]"
              onClick={() => setShowEmptyMessage(false)}>×</button>
          </div>
        )}
      </div>
      <dialog ref={renameDialog} aria-labelledby="rename-board-title"
        className="m-auto w-[min(92vw,26rem)] rounded-xl border border-[var(--border)] bg-[var(--chrome)] p-5 text-[var(--ink)] shadow-xl backdrop:bg-black/60">
        <form onSubmit={(event) => {
          event.preventDefault();
          const nextName = boardNameInput.trim();
          if (nextName !== name) history.disable(() => rename(nextName));
          renameDialog.current?.close();
        }}>
          <h2 id="rename-board-title" className="text-lg font-semibold">Rename board</h2>
          <label htmlFor="board-name" className="mt-4 block text-sm font-medium">Board name</label>
          <input id="board-name" autoFocus value={boardNameInput} maxLength={70} placeholder="Untitled board"
            onChange={(event) => setBoardNameInput(event.target.value)}
            className="mt-2 w-full rounded-md border border-[var(--border)] bg-[var(--panel)] px-3 py-2.5 text-sm placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-green" />
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className="board-action" onClick={() => renameDialog.current?.close()}>Cancel</button>
            <button type="submit" className="board-action board-action-primary">Save name</button>
          </div>
        </form>
      </dialog>
      <dialog ref={dialog} aria-labelledby="board-drafts-title"
        className="m-auto w-[min(92vw,28rem)] max-h-[90dvh] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--chrome)] p-5 text-[var(--ink)] backdrop:bg-black/60">
        <h2 id="board-drafts-title" className="text-lg font-semibold">
          {destination === undefined ? "Drafts and recent boards" : "Save this board as a draft?"}
        </h2>
        {destination === undefined ? (
          <>
            <p className="mt-2 text-sm text-[var(--muted)]">{drafts.length} of {draftLimit} drafts saved in this browser.</p>
            <ul className="my-4 space-y-2">
              {drafts.map((draft) => (
                <li key={draft.board} className="flex justify-between gap-2">
                  <button type="button" className="board-action" onClick={() => leave(draft.board)}>
                    {boardLabel(draft.board, draft.name)}
                  </button>
                  <button type="button" className="board-action" onClick={() => writeDrafts(drafts.filter((item) => item.board !== draft.board))}>
                    Remove draft
                  </button>
                </li>
              ))}
            </ul>
            <h3 className="mt-4 text-sm font-semibold">Recent boards</h3>
            {recent.length === 0 && <p className="my-2 text-sm text-[var(--muted)]">No recent boards with content.</p>}
            <ul className="my-3 max-h-52 space-y-1 overflow-y-auto">
              {recent.map((entry) => (
                <li key={entry.board}>
                  <button type="button" className="board-action max-w-full" onClick={() => leave(entry.board)}>
                    <span className="truncate">{boardLabel(entry.board, entry.name)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="my-3 text-sm text-[var(--muted)]">Save a shortcut to this board in this browser. The shared board and its content stay available through its link.</p>
            {full && (
              <label className="my-3 block text-sm">
                All three slots are full. Choose a draft to replace.
                <select className="mt-2 block w-full rounded-md bg-[var(--hover)] p-2" value={replacement} onChange={(event) => setReplacement(event.target.value)}>
                  <option value="">Choose a draft</option>
                  {drafts.map((draft, index) => (
                    <option key={draft.board} value={index + 1}>
                      {boardLabel(draft.board, draft.name)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </>
        )}
        {error && <p role="alert" className="my-3 text-sm text-red-300">Draft storage is unavailable in this browser.</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="board-action" onClick={() => dialog.current?.close()}>
            {destination === undefined ? "Close" : "Cancel"}
          </button>
          {destination !== undefined && (
            <>
              <button type="button" className="board-action" onClick={() => navigate(destination)}>Continue without saving</button>
              <button type="button" className="board-action board-action-primary disabled:opacity-50"
                disabled={!hasContent || (full && !replacement)} onClick={save}>Save draft</button>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
