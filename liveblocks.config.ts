import type { JsonObject, LiveMap } from "@liveblocks/client";

import type { ReactionEvent } from "@/types/type";

export type Presence = {
  cursor: { x: number; y: number } | null;
  message: string | null;
};

type Storage = {
  removedCommentIds: LiveMap<string, true>;
  canvasObjects: LiveMap<string, JsonObject>;
};

export type ThreadMetadata = {
  resolved: boolean;
  zIndex: number;
  time?: number;
  x: number;
  y: number;
};

declare global {
  interface Liveblocks {
    Presence: Presence;
    Storage: Storage;
    RoomEvent: ReactionEvent;
    ThreadMetadata: ThreadMetadata;
  }
}

export {
  RoomProvider,
  useMyPresence,
  useSelf,
  useOthers,
  useBroadcastEvent,
  useEventListener,
  useStorage,
  useUndo,
  useRedo,
  useMutation,
  useThreads,
  useCreateThread,
  useEditThreadMetadata,
  useErrorListener,
} from "@liveblocks/react/suspense";
