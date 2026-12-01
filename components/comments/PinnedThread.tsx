"use client";

import { AvatarFace } from "@/components/users/Avatar";
import { useState } from "react";
import type { ThreadData } from "@liveblocks/client";
import { Comment, Thread, type CommentProps } from "@liveblocks/react-ui";

import { type ThreadMetadata, useMutation, useOthers, useSelf, useStorage } from "@/liveblocks.config";

function BoardComment(props: CommentProps) {
  const id = props.comment.userId;
  const profile = useStorage((storage) => storage.profiles?.[id]);
  const me = useSelf((user) => user.id === id ? user.info : undefined);
  const other = useOthers().find((user) => user.id === id)?.info;
  const author = me ?? other ?? profile;
  const name = author?.name ?? "Collaborator";

  return (
    <Comment {...props}
      author={<span>{name}</span>}
      avatar={<AvatarFace name={name} photo={author?.avatar} className="h-7 w-7" />}
    />
  );
}

const threadComponents = { Comment: BoardComment };

type Props = {
  thread: ThreadData<ThreadMetadata>;
  authorId?: string;
  onFocus: (threadId: string) => void;
};

export const PinnedThread = ({ thread, onFocus, authorId }: Props) => {
  const currentUser = useSelf();
  const currentUserId = currentUser.id;
  const others = useOthers();
  const storedAuthor = useStorage((storage) => authorId ? storage.profiles?.[authorId] : undefined);
  const author = authorId && authorId === currentUserId ? currentUser.info : others.find((user) => user.id === authorId)?.info;
  const authorName = thread.metadata.authorName ?? author?.name ?? storedAuthor?.name ?? "Collaborator";
  const authorAvatar = thread.metadata.authorAvatar ?? (thread.metadata.authorName ? undefined : author?.avatar ?? storedAuthor?.avatar);
  const removeFromBoard = useMutation(({ storage }, commentId: string) => {
    storage.get("removedCommentIds").set(commentId, true);
  }, []);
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
        aria-label={`${minimized ? "Open" : "Close"} comment thread by ${authorName}`}
        aria-expanded={!minimized}
        className="relative flex h-9 w-9 shrink-0 cursor-pointer select-none items-center justify-center rounded-bl-full rounded-br-full rounded-tl-md rounded-tr-full bg-white shadow"
        data-draggable={true}
        onClick={() => setMinimized((current) => !current)}
      >
        <AvatarFace name={authorName} photo={authorAvatar} className="h-7 w-7" />
      </button>
      {!minimized && (
        <div className="flex min-w-60 flex-col overflow-hidden rounded-lg bg-white text-sm text-slate-900 shadow">
          <Thread
            thread={thread}
            components={threadComponents}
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
