"use client";

import Image from "next/image";
import { useState } from "react";
import type { ThreadData } from "@liveblocks/client";
import { Comment, Thread } from "@liveblocks/react-ui";

import { type ThreadMetadata, useMutation, useSelf } from "@/liveblocks.config";

type Props = {
  thread: ThreadData<ThreadMetadata>;
  onFocus: (threadId: string) => void;
};

export const PinnedThread = ({ thread, onFocus }: Props) => {
  const currentUserId = useSelf((self) => self.id);
  const removeFromBoard = useMutation(({ storage }, commentId: string) => {
    storage.get("removedCommentIds").set(commentId, true);
  }, []);
  const [avatarIndex] = useState(() => Math.floor(Math.random() * 30));
  const [minimized, setMinimized] = useState(
    () => Date.now() - thread.createdAt.getTime() > 100
  );

  return (
    <div
      className="absolute flex gap-4"
      onFocusCapture={() => onFocus(thread.id)}
    >
      <button
        type="button"
        aria-label={minimized ? "Open comment thread" : "Close comment thread"}
        aria-expanded={!minimized}
        className="relative flex h-9 w-9 shrink-0 cursor-pointer select-none items-center justify-center rounded-bl-full rounded-br-full rounded-tl-md rounded-tr-full bg-white shadow"
        data-draggable={true}
        onClick={() => setMinimized((current) => !current)}
      >
        <Image
          src={`https://liveblocks.io/avatars/avatar-${avatarIndex}.png`}
          alt=""
          width={28}
          height={28}
          draggable={false}
          className="rounded-full"
        />
      </button>
      {!minimized && (
        <div className="flex min-w-60 flex-col overflow-hidden rounded-lg bg-white text-sm shadow">
          <Thread
            thread={thread}
            indentCommentContent={false}
            showActions
            commentDropdownItems={({ children, comment }) =>
              currentUserId && comment.userId === currentUserId ? children : (
                <>
                  {children}
                  <Comment.DropdownItem
                    onSelect={() => {
                      if (window.confirm("Remove this comment from the board for everyone?")) {
                        removeFromBoard(comment.id);
                      }
                    }}
                  >
                    Delete comment from board
                  </Comment.DropdownItem>
                </>
              )
            }
            onKeyUp={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
