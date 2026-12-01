import { ActiveSelection, Canvas, Circle, FabricObject, IText, Line, Path, PencilBrush, classRegistry, util, type CanvasEvents, Point } from "fabric";
import { v4 as uuid4 } from "uuid";

import type {
  CanvasMouseDown,
  CanvasMouseMove,
  CanvasMouseUp,
  CanvasObjectModified,
  CanvasObjectScaling,
  CanvasPathCreated,
  CanvasSelectionCreated,
  RenderCanvas,
  ShapeDrawing,
} from "@/types/type";
import { defaultNavElement } from "@/constants";
import { orderedLayers } from "./board-layers";
import { createSpecificShape } from "./shapes";

// initialize fabric canvas
export const initializeFabric = ({
  fabricRef,
  canvasRef,
}: {
  fabricRef: React.MutableRefObject<Canvas | null>;
  canvasRef: React.MutableRefObject<HTMLCanvasElement | null>;
}) => {
  // get canvas element
  const canvasElement = document.getElementById("canvas");

  // create fabric canvas
  const canvas = new Canvas(canvasRef.current ?? undefined, {
    width: canvasElement?.clientWidth,
    height: canvasElement?.clientHeight,
    preserveObjectStacking: false,
  });
  const pencil = new PencilBrush(canvas);
  pencil.width = 5;
  canvas.freeDrawingBrush = pencil;

  // set canvas reference to fabricRef so we can use it later anywhere outside canvas listener
  fabricRef.current = canvas;

  return canvas;
};

export const handleCanvasMouseDown = ({
  options,
  canvas,
  selectedShapeRef,
  drawingRef,
}: CanvasMouseDown) => {
  const tool = selectedShapeRef.current;
  const { e, scenePoint, target } = options;

  if (tool === defaultNavElement.value || canvas.isDrawingMode || drawingRef.current) return;
  if ("button" in e && e.button !== 0) return;

  if (target && (target.type === tool || target instanceof ActiveSelection)) {
    canvas.setActiveObject(target);
    target.setCoords();
    return;
  }

  const shape = createSpecificShape(tool, scenePoint);
  if (shape) {
    drawingRef.current = { shape, start: scenePoint, hasPreview: false };
  }
};

const resizeDrawing = ({ shape, start, hasPreview }: ShapeDrawing, point: Point) => {
  const dx = point.x - start.x;
  const dy = point.y - start.y;
  if (shape instanceof IText || (!hasPreview && dx === 0 && dy === 0)) return false;

  if (shape instanceof Line) {
    shape.set({ x2: point.x, y2: point.y });
  } else if (shape instanceof Path) {
    shape.set({
      left: Math.min(start.x, point.x),
      top: Math.min(start.y, point.y),
      scaleX: Math.max(Math.abs(dx), 1) / shape.width,
      scaleY: Math.max(Math.abs(dy), 1) / shape.height,
    });
  } else if (shape instanceof Circle) {
    const diameter = Math.max(Math.abs(dx), Math.abs(dy), 1);
    shape.set({
      radius: diameter / 2,
      left: dx < 0 ? start.x - diameter : start.x,
      top: dy < 0 ? start.y - diameter : start.y,
    });
  } else {
    shape.set({
      left: Math.min(start.x, point.x),
      top: Math.min(start.y, point.y),
      width: Math.max(Math.abs(dx), 1),
      height: Math.max(Math.abs(dy), 1),
    });
  }

  shape.setCoords();
  return true;
};

export const handleCanvasMouseMove = ({
  options,
  canvas,
  drawingRef,
  syncShapeInStorage,
}: CanvasMouseMove) => {
  const drawing = drawingRef.current;
  if (!drawing || !resizeDrawing(drawing, options.scenePoint)) return;

  if (!drawing.hasPreview) {
    drawing.hasPreview = true;
    canvas.add(drawing.shape);
  }
  canvas.requestRenderAll();
  syncShapeInStorage(drawing.shape);
};

export const handleCanvasMouseUp = ({
  options,
  canvas,
  drawingRef,
  activeObjectRef,
  selectedShapeRef,
  syncShapeInStorage,
  setActiveElement,
}: CanvasMouseUp) => {
  const drawing = drawingRef.current;
  if (!drawing || ("button" in options.e && options.e.button !== 0)) return;

  resizeDrawing(drawing, options.scenePoint);
  if (!drawing.hasPreview) canvas.add(drawing.shape);
  canvas.requestRenderAll();

  drawingRef.current = null;
  activeObjectRef.current = null;
  selectedShapeRef.current = defaultNavElement.value;
  canvas.selection = true;
  setActiveElement(defaultNavElement);
  syncShapeInStorage(drawing.shape);
};

// update shape in storage when object is modified
export const handleCanvasObjectModified = ({
  options,
  syncShapeInStorage,
}: CanvasObjectModified) => {
  const target = options.target;
  if (!target) return;

  syncShapeInStorage(target);
};

// update shape in storage when path is created when in freeform mode
export const handlePathCreated = ({
  options,
  syncShapeInStorage,
}: CanvasPathCreated) => {
  // get path object
  const path = options.path;
  if (!path) return;

  // set unique id to path object
  path.objectId = uuid4();

  // sync shape in storage
  syncShapeInStorage(path);
};

// check how object is moving on canvas and restrict it to canvas boundaries
export const handleCanvasObjectMoving = ({
  options,
}: {
  options: CanvasEvents["object:moving"];
}) => {
  const { target } = options;
  const canvas = target.canvas;
  if (!canvas) return;

  target.setCoords();
  const bounds = target.getBoundingRect();
  const left = Math.max(0, Math.min(bounds.left, canvas.width - bounds.width));
  const top = Math.max(0, Math.min(bounds.top, canvas.height - bounds.height));
  target.set({ left: target.left + left - bounds.left, top: target.top + top - bounds.top });
  target.setCoords();
};

// set element attributes when element is selected
export const handleCanvasSelectionCreated = ({
  selected,
  isEditingRef,
  setElementAttributes,
}: CanvasSelectionCreated) => {
  // if user is editing manually, return
  if (isEditingRef.current) return;

  // if no element is selected, return
  if (selected.length !== 1) return;

  // get the selected element
  const [selectedElement] = selected;
  const text = selectedElement instanceof IText ? selectedElement : null;

  // if only one element is selected, set element attributes
  if (selectedElement) {
    // calculate scaled dimensions of the object
    const scaledWidth = selectedElement?.scaleX
      ? selectedElement?.width! * selectedElement?.scaleX
      : selectedElement?.width;

    const scaledHeight = selectedElement?.scaleY
      ? selectedElement?.height! * selectedElement?.scaleY
      : selectedElement?.height;

    setElementAttributes({
      width: scaledWidth?.toFixed(0).toString() || "",
      height: scaledHeight?.toFixed(0).toString() || "",
      fill: selectedElement?.fill?.toString() || "",
      stroke: typeof selectedElement.stroke === "string" ? selectedElement.stroke : "",
      fontSize: text ? String(text.fontSize) : "",
      fontFamily: text?.fontFamily || "",
      fontWeight: text ? String(text.fontWeight) : "",
    });
  }
};

// update element attributes when element is scaled
export const handleCanvasObjectScaling = ({
  options,
  setElementAttributes,
}: CanvasObjectScaling) => {
  const selectedElement = options.target;

  // calculate scaled dimensions of the object
  const scaledWidth = selectedElement?.scaleX
    ? selectedElement?.width! * selectedElement?.scaleX
    : selectedElement?.width;

  const scaledHeight = selectedElement?.scaleY
    ? selectedElement?.height! * selectedElement?.scaleY
    : selectedElement?.height;

  setElementAttributes((prev) => ({
    ...prev,
    width: scaledWidth?.toFixed(0).toString() || "",
    height: scaledHeight?.toFixed(0).toString() || "",
  }));
};

// Render each storage snapshot in its original stacking order.
export const renderCanvas = async ({
  fabricRef,
  canvasObjects,
  layers,
  activeObjectRef,
  drawingRef,
  signal,
}: RenderCanvas) => {
  const canvas = fabricRef.current;
  if (!canvas) return;

  const shapes = orderedLayers(canvasObjects, layers)
    .filter(([, shape]) => typeof shape.type === "string" && classRegistry.has(shape.type))
    .map(([objectId, shape]) => ({ ...shape, objectId }));

  try {
    const objects = await util.enlivenObjects<FabricObject>(shapes, {
      signal,
      reviver: (shape, object) => {
        if (!(object instanceof FabricObject)) return;
        object.objectId = shape.objectId;
        const layer = layers[shape.objectId];
        if (layer?.hidden) object.visible = false;
        if (layer?.locked || layer?.hidden) object.set({ selectable: false, evented: false });
      },
    });
    if (signal.aborted || fabricRef.current !== canvas) {
      objects.forEach((object) => object.dispose());
      return;
    }

    // Keep the local preview while applying snapshots that contain a copy of it.
    const drawing = drawingRef.current;
    const preview = drawing?.hasPreview ? drawing.shape : null;
    const storedObjects = objects.filter((object) => {
      if (!preview || object.objectId !== preview.objectId) return true;
      object.dispose();
      return false;
    });
    const activeIds = new Set(canvas.getActiveObjects().map((object) => object.objectId));
    if (!activeIds.size && activeObjectRef.current) activeIds.add(activeObjectRef.current.objectId);
    canvas.discardActiveObject();
    canvas.remove(...canvas.getObjects().filter((object) => object !== preview));
    canvas.insertAt(0, ...storedObjects);

    const selected = storedObjects.filter((object) => object.selectable && object.objectId && activeIds.has(object.objectId));
    if (selected.length === 1) canvas.setActiveObject(selected[0]);
    if (selected.length > 1) canvas.setActiveObject(new ActiveSelection(selected, { canvas }));
    canvas.requestRenderAll();
  } catch (error) {
    if (!signal.aborted) console.error("Could not render the board's shapes.", error);
  }
};

// resize canvas dimensions on window resize
export const handleResize = ({ canvas }: { canvas: Canvas | null }) => {
  const canvasElement = document.getElementById("canvas");
  if (!canvasElement) return;

  if (!canvas) return;

  canvas.setDimensions({
    width: canvasElement.clientWidth,
    height: canvasElement.clientHeight,
  });
};

export const GRID_SIZE = 24;

export function snapCoordinate(value: number) {
  return Math.round(value / GRID_SIZE) * GRID_SIZE;
}

function updateGrid(canvas: Canvas) {
  const board = canvas.wrapperEl.parentElement;
  const [zoom, , , , x, y] = canvas.viewportTransform;
  board?.style.setProperty("--board-grid-size", `${GRID_SIZE * zoom}px`);
  board?.style.setProperty("--board-grid-offset", `${x}px ${y}px`);
}

export function zoomBoard(canvas: Canvas, requested: number, point = canvas.getCenterPoint()) {
  const zoom = Math.min(2, Math.max(0.1, requested));
  canvas.zoomToPoint(point, zoom);
  updateGrid(canvas);
  return zoom;
}

export function fitBoard(canvas: Canvas) {
  const bounds = canvas.getObjects().filter((object) => object.visible).map((object) => object.getBoundingRect());
  if (!bounds.length) {
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
  } else {
    const left = Math.min(...bounds.map((box) => box.left));
    const top = Math.min(...bounds.map((box) => box.top));
    const right = Math.max(...bounds.map((box) => box.left + box.width));
    const bottom = Math.max(...bounds.map((box) => box.top + box.height));
    const zoom = Math.min(1, Math.max(1, canvas.width - 64) / Math.max(1, right - left),
      Math.max(1, canvas.height - 64) / Math.max(1, bottom - top));
    canvas.setViewportTransform([
      zoom, 0, 0, zoom,
      (canvas.width - (left + right) * zoom) / 2,
      (canvas.height - (top + bottom) * zoom) / 2,
    ]);
  }
  updateGrid(canvas);
  return canvas.getZoom();
}

export function handleCanvasZoom({ options, canvas }: { options: CanvasEvents["mouse:wheel"]; canvas: Canvas }) {
  const zoom = zoomBoard(canvas, canvas.getZoom() + options.e.deltaY * 0.001, options.viewportPoint);
  options.e.preventDefault();
  options.e.stopPropagation();
  return zoom;
}

export function snapPoint(point: Point) {
  return new Point(snapCoordinate(point.x), snapCoordinate(point.y));
}
