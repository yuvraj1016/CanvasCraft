"use client";

import { useOthers, useSelf } from "@/liveblocks.config";

import Avatar from "./Avatar";

const ActiveUsers = () => {
  const others = useOthers();
  const currentUser = useSelf();

  return (
    <div className="flex items-center gap-1">
      <Avatar
        name={currentUser.info?.name ?? "You"}
        photo={currentUser.info?.avatar}
        otherStyles="border-[3px] border-primary-green"
      />
      {others.slice(0, 2).map(({ connectionId, info }) => (
        <Avatar key={connectionId} name={info?.name ?? "Collaborator"} photo={info?.avatar} otherStyles="-ml-3" />
      ))}
      {others.length > 2 && (
        <div className="z-10 -ml-3 grid h-9 w-9 place-items-center rounded-full bg-primary-black">
          +{others.length - 2}
        </div>
      )}
    </div>
  );
};

export default ActiveUsers;
