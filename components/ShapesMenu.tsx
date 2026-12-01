"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";

import { ShapesMenuProps } from "@/types/type";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-9 gap-1 px-2" title="Drawing tools" aria-label="Drawing tools">
            <Image
              src={activeItem?.icon ?? icon}
              alt=""
              width={19}
              height={19}
              className={activeItem ? "invert" : ""}
            />
            <ChevronDown size={12} aria-hidden />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" sideOffset={10} loop className="max-h-[var(--radix-dropdown-menu-content-available-height)] w-72 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-xl border-[var(--border)] bg-[var(--chrome)] p-2 text-[var(--ink)] shadow-xl">
          <DropdownMenuLabel className="px-2 pb-2 text-xs text-[var(--muted)]">Drawing tools</DropdownMenuLabel>
          <div className="grid grid-cols-2 gap-1">
            {items.map((item) => (
              <DropdownMenuItem
                key={item.value}
                onSelect={() => handleActiveElement(item)}
                className={`cursor-pointer gap-2 rounded-md px-1.5 py-1.5 focus:bg-[var(--hover)] focus:text-[var(--ink)] ${
                  item === activeItem ? "bg-primary-green text-primary-black" : ""
                }`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${item === activeItem ? "bg-black/10" : "bg-[var(--hover)]"}`}>
                  <Image
                    src={item.icon}
                    alt=""
                    width={20}
                    height={20}
                    className={item === activeItem ? "invert" : ""}
                  />
                </span>
                <span className="text-xs">{item.name}</span>
              </DropdownMenuItem>
            ))}
          </div>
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
