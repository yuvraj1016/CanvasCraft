"use client";

import Image from "next/image";
import { useState } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

type Props = {
  name: string;
  photo?: string | null;
  otherStyles?: string;
};

export function AvatarFace({ name, photo, className = "h-full w-full" }: Pick<Props, "name" | "photo"> & { className?: string }) {
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

  return (
    <span className={`relative grid place-items-center overflow-hidden rounded-full bg-primary-grey-200 text-xs font-semibold text-white ${className}`}>
        {photo?.startsWith("https://lh3.googleusercontent.com/") && photo !== failedPhoto ? (
          <Image src={photo} alt="" fill sizes="36px" draggable={false} className="object-cover" onError={() => setFailedPhoto(photo)} />
        ) : (
          <span aria-hidden>{initials}</span>
        )}
    </span>
  );
}

const Avatar = ({ name, photo, otherStyles }: Props) => {
  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        aria-label={name}
        className={`relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary-grey-200 text-xs font-semibold text-white ${otherStyles ?? ""}`}
      >
        <AvatarFace name={name} photo={photo} />
      </TooltipTrigger>
      <TooltipContent className="border-none bg-primary-grey-200 px-2.5 py-1.5 text-xs">
        {name}
      </TooltipContent>
    </Tooltip>
  );
};

export default Avatar;
