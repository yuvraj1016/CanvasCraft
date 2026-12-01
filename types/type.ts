import type { BaseUserMeta, User } from "@liveblocks/client";
import type { Canvas, CanvasEvents, FabricObject, Point } from "fabric";

import type { Presence } from "@/liveblocks.config";

export enum CursorMode {
  Hidden,
  Chat,
  ReactionSelector,
  Reaction,
}

export type CursorState =
  | {
      mode: CursorMode.Hidden;
    }
  | {
      mode: CursorMode.Chat;
      message: string;
      previousMessage: string | null;
    }
  | {
      mode: CursorMode.ReactionSelector;
    }
  | {
      mode: CursorMode.Reaction;
      reaction: string;
      isPressed: boolean;
    };

export type Reaction = {
  value: string;
  timestamp: number;
  point: { x: number; y: number };
};

export type ReactionEvent = {
  x: number;
  y: number;
  value: string;
};

export type Attributes = {
  width: string;
  height: string;
  fontSize: string;
  fontFamily: string;
  fontWeight: string;
  fill: string;
  stroke: string;
};

export type ActiveElement = {
  name: string;
  value: string;
  icon: string;
} | null;

declare module "fabric" {
  interface FabricObject {
    objectId?: string;
  }
}

export type ModifyShape = {
  canvas: Canvas;
  property: string;
  value: any;
  activeObjectRef: React.MutableRefObject<FabricObject | null>;
  syncShapeInStorage: (shape: FabricObject) => void;
};

export type ElementDirection = {
  canvas: Canvas;
  direction: string;
  syncShapeInStorage: (shape: FabricObject) => void;
};

export type ImageUpload = {
  file: File;
  canvas: React.MutableRefObject<Canvas | null>;
  syncShapeInStorage: (shape: FabricObject) => void;
};

export type RightSidebarProps = {
  elementAttributes: Attributes;
  setElementAttributes: React.Dispatch<React.SetStateAction<Attributes>>;
  fabricRef: React.RefObject<Canvas | null>;
  activeObjectRef: React.RefObject<FabricObject | null>;
  isEditingRef: React.MutableRefObject<boolean>;
  syncShapeInStorage: (obj: FabricObject) => void;
};

export type NavbarProps = {
  activeElement: ActiveElement;
  imageInputRef: React.MutableRefObject<HTMLInputElement | null>;
  handleImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleActiveElement: (element: ActiveElement) => void;
};

export type ShapesMenuProps = NavbarProps & {
  icon: string;
  items: NonNullable<ActiveElement>[];
};

export type LiveCursorProps = {
  others: readonly User<Presence, BaseUserMeta>[];
};

export type ShapeDrawing = {
  shape: FabricObject;
  start: Point;
  hasPreview: boolean;
};

export type CanvasMouseDown = {
  options: CanvasEvents["mouse:down"];
  canvas: Canvas;
  selectedShapeRef: React.RefObject<string>;
  drawingRef: React.RefObject<ShapeDrawing | null>;
};

export type CanvasMouseMove = {
  options: CanvasEvents["mouse:move"];
  canvas: Canvas;
  drawingRef: React.RefObject<ShapeDrawing | null>;
  syncShapeInStorage: (shape: FabricObject) => void;
};

export type CanvasMouseUp = {
  options: CanvasEvents["mouse:up"];
  canvas: Canvas;
  drawingRef: React.RefObject<ShapeDrawing | null>;
  activeObjectRef: React.RefObject<FabricObject | null>;
  selectedShapeRef: React.RefObject<string>;
  syncShapeInStorage: (shape: FabricObject) => void;
  setActiveElement: React.Dispatch<React.SetStateAction<ActiveElement>>;
};

export type CanvasObjectModified = {
  options: CanvasEvents["object:modified"];
  syncShapeInStorage: (shape: FabricObject) => void;
};

export type CanvasPathCreated = {
  options: CanvasEvents["path:created"];
  syncShapeInStorage: (shape: FabricObject) => void;
};

export type CanvasSelectionCreated = {
  selected: FabricObject[];
  isEditingRef: React.MutableRefObject<boolean>;
  setElementAttributes: React.Dispatch<React.SetStateAction<Attributes>>;
};

export type CanvasObjectScaling = {
  options: CanvasEvents["object:scaling"];
  setElementAttributes: React.Dispatch<React.SetStateAction<Attributes>>;
};

export type RenderCanvas = {
  layers: Readonly<Record<string, import("@/lib/board-layers").LayerSettings>>;
  fabricRef: React.MutableRefObject<Canvas | null>;
  canvasObjects: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  activeObjectRef: React.RefObject<FabricObject | null>;
  drawingRef: React.RefObject<ShapeDrawing | null>;
  signal: AbortSignal;
};

export type CursorChatProps = {
  cursor: { x: number; y: number };
  cursorState: CursorState;
  setCursorState: (cursorState: CursorState) => void;
  updateMyPresence: (presence: Partial<Presence>) => void;
};
