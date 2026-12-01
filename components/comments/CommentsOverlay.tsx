"use client";

import { useCallback, useRef, useState } from "react";
import { ThreadData } from "@liveblocks/client";

import { ThreadMetadata, useEditThreadMetadata, useErrorListener, useStorage, useThreads } from "@/liveblocks.config";
import { useMaxZIndex } from "@/lib/useMaxZIndex";

import { PinnedThread } from "./PinnedThread";

type OverlayThreadProps = {
  thread: ThreadData<ThreadMetadata>;
  maxZIndex: number;
  authorId?: string;
};

export const CommentsOverlay = () => {
  /**
   * We're using the useThreads hook to get the list of threads
   * in the room.
   *
   * useThreads: https://liveblocks.io/docs/api-reference/liveblocks-react#useThreads
   */
  const { threads } = useThreads();
  const removedCommentIds = useStorage((root) => root.removedCommentIds);
  const [deleteFailed, setDeleteFailed] = useState(false);

  useErrorListener((error) => {
    if (error.context.type === "DELETE_COMMENT_ERROR") setDeleteFailed(true);
  });

  // get the max z-index of a thread
  const maxZIndex = useMaxZIndex();

  return (
    <div>
      {deleteFailed && (
        <div
          role="alert"
          className="absolute bottom-4 right-4 z-50 flex items-center gap-3 rounded-md bg-primary-black px-4 py-3 text-sm text-white shadow"
        >
          <span>Couldn’t delete the comment. Try again.</span>
          <button
            type="button"
            className="underline"
            onClick={() => setDeleteFailed(false)}
          >
            Dismiss
          </button>
        </div>
      )}
      {threads
        .filter((thread) => !thread.metadata.resolved)
        .map((thread) => ({
          ...thread,
          authorId: thread.comments[0]?.userId,
          comments: thread.comments.filter(
            (comment) => comment.body && !removedCommentIds[comment.id]
          ),
        }))
        .filter((thread) => thread.comments.length > 0)
        .map((thread) => (
          <OverlayThread key={thread.id} thread={thread} authorId={thread.authorId} maxZIndex={maxZIndex} />
        ))}
    </div>
  );
};

const OverlayThread = ({ thread, maxZIndex, authorId }: OverlayThreadProps) => {
  /**
   * We're using the useEditThreadMetadata hook to edit the metadata
   * of a thread.
   *
   * useEditThreadMetadata: https://liveblocks.io/docs/api-reference/liveblocks-react#useEditThreadMetadata
   */
  const editThreadMetadata = useEditThreadMetadata();

  // We're using a ref to get the thread element to position it
  const threadRef = useRef<HTMLDivElement>(null);

  // If other thread(s) above, increase z-index on last element updated
  const handleIncreaseZIndex = useCallback(() => {
    if (maxZIndex === thread.metadata.zIndex) {
      return;
    }

    // Update the z-index of the thread in the room
    editThreadMetadata({
      threadId: thread.id,
      metadata: {
        zIndex: maxZIndex + 1,
      },
    });
  }, [thread, editThreadMetadata, maxZIndex]);

  return (
    <div
      ref={threadRef}
      id={`thread-${thread.id}`}
      className="absolute left-0 top-0 flex gap-5"
      style={{
        transform: `translate(${thread.metadata.x}px, ${thread.metadata.y}px)`,
      }}
    >
      {/* render the thread */}
      <PinnedThread thread={thread} authorId={authorId} onFocus={handleIncreaseZIndex} />
    </div>
  );
};
