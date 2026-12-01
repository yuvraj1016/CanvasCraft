"use client";

import { LiveMap, LiveObject } from "@liveblocks/client";
import { ClientSideSuspense, LiveblocksProvider } from "@liveblocks/react";

import Loader from "@/components/Loader";
import { useEffect } from "react";
import { RoomProvider, useHistory, useMutation, useSelf, useStorage } from "@/liveblocks.config";

type Props = {
  roomId: string;
  children: React.ReactNode;
};

function PublishProfile() {
  const user = useSelf();
  // Presence can arrive before storage. This suspense hook waits for the shared map.
  const savedProfile = useStorage((storage) => user.id ? storage.profiles?.[user.id] : undefined);
  const history = useHistory();
  const publish = useMutation(({ storage }, id: string, name: string, avatar?: string) => {
    const profiles = storage.get("profiles");
    const previous = profiles.get(id);
    if (previous?.name === name && previous.avatar === avatar) return;
    profiles.set(id, { name, ...(avatar ? { avatar } : {}) });
  }, []);
  const id = user.id;
  const name = user.info?.name;
  const avatar = user.info?.avatar;
  useEffect(() => {
    if (!id || !name || !user.canWrite) return;
    if (savedProfile?.name === name && savedProfile.avatar === avatar) return;
    history.disable(() => publish(id, name, avatar));
  }, [history, id, name, avatar, user.canWrite, publish, savedProfile]);
  return null;
}

const Room = ({ children, roomId }: Props) => {
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth" throttle={16}>
      <RoomProvider
        id={roomId}
        initialPresence={{ cursor: null, message: null }}
        initialStorage={{ boardDetails: new LiveObject({ name: "" }), layers: new LiveMap(), canvasObjects: new LiveMap(), removedCommentIds: new LiveMap(), profiles: new LiveMap() }}
      >
        <ClientSideSuspense fallback={<Loader />}>
          {() => <><PublishProfile />{children}</>}
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  );
};

export default Room;
