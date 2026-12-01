import type { JsonObject, LiveMap, LiveObject } from "@liveblocks/client";

import type { LayerSettings } from "@/lib/board-layers";
import type { ReactionEvent } from "@/types/type";

export type Presence = {
  cursor: { x: number; y: number } | null;
  message: string | null;
};

type Storage = {
  boardDetails: LiveObject<{ name: string }>;
  layers: LiveMap<string, LayerSettings>;
  profiles: LiveMap<string, { name: string; avatar?: string }>;
  removedCommentIds: LiveMap<string, true>;
  canvasObjects: LiveMap<string, JsonObject>;
};

export type ThreadMetadata = {
  resolved: boolean;
  authorName?: string;
  authorAvatar?: string;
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
  useHistory,
  useCanUndo,
  useCanRedo,
  useMutation,
  useThreads,
  useCreateThread,
  useEditThreadMetadata,
  useErrorListener,
} from "@liveblocks/react/suspense";
