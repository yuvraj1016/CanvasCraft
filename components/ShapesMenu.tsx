"use client";

import Image from "next/image";

import { ShapesMenuProps } from "@/types/type";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";

const ShapesMenu = ({
  icon,
  items,
  activeElement,
  handleActiveElement,
  handleImageUpload,
  imageInputRef,
}: ShapesMenuProps) => {
  const activeItem = items.find((item) => item.value === activeElement?.value);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild className="no-ring">
          <Button className="relative h-5 w-5 object-contain" aria-label="Drawing tools">
            <Image
              src={activeItem?.icon ?? icon}
              alt=""
              fill
              className={activeItem ? "invert" : ""}
            />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="mt-5 flex flex-col gap-y-1 border-none bg-primary-black py-4 text-white">
          {items.map((item) => (
            <DropdownMenuItem
              key={item.value}
              onSelect={() => handleActiveElement(item)}
              className={`gap-2 rounded-none px-5 py-3 focus:bg-primary-grey-200 focus:text-white ${
                item === activeItem ? "bg-primary-green text-primary-black" : ""
              }`}
            >
              <Image
                src={item.icon}
                alt=""
                width={20}
                height={20}
                className={item === activeItem ? "invert" : ""}
              />
              {item.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        type="file"
        className="hidden"
        ref={imageInputRef}
        accept="image/*"
        onChange={handleImageUpload}
      />
    </>
  );
};

export default ShapesMenu;
