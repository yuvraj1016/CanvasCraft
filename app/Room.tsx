"use client";

import { LiveMap } from "@liveblocks/client";
import { ClientSideSuspense, LiveblocksProvider } from "@liveblocks/react";

import Loader from "@/components/Loader";
import { CANVAS_ROOM_ID } from "@/constants";
import { RoomProvider } from "@/liveblocks.config";

type Props = {
  children: React.ReactNode;
  guestAuthEnabled: boolean;
};

const Room = ({ children, guestAuthEnabled }: Props) => {
  const auth = guestAuthEnabled
    ? { authEndpoint: "/api/liveblocks-auth" }
    : { publicApiKey: process.env.NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY! };

  return (
    <LiveblocksProvider {...auth} throttle={16}>
      <RoomProvider
        id={CANVAS_ROOM_ID}
        initialPresence={{ cursor: null, message: null }}
        initialStorage={{ canvasObjects: new LiveMap(), removedCommentIds: new LiveMap() }}
      >
        <ClientSideSuspense fallback={<Loader />}>
          {() => children}
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  );
};

export default Room;
