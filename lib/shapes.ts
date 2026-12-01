import { ActiveSelection, Circle, FabricImage, IText, Line, Path, Rect, Triangle, type FabricObject } from "fabric";
import { v4 as uuidv4 } from "uuid";

import { extraShapes } from "@/constants/extra-shapes";
import type { ElementDirection, ImageUpload, ModifyShape } from "@/types/type";

type ShapePoint = { x: number; y: number };

const topLeftOrigin = { originX: "left", originY: "top" } as const;

const identifyShape = <T extends FabricObject>(shape: T) =>
  Object.assign(shape, { objectId: uuidv4() });

export const createRectangle = (pointer: ShapePoint) =>
  identifyShape(new Rect({
    ...topLeftOrigin,
    left: pointer.x,
    top: pointer.y,
    width: 100,
    height: 100,
    fill: "#aabbcc",
  }));

export const createTriangle = (pointer: ShapePoint) =>
  identifyShape(new Triangle({
    ...topLeftOrigin,
    left: pointer.x,
    top: pointer.y,
    width: 100,
    height: 100,
    fill: "#aabbcc",
  }));

export const createCircle = (pointer: ShapePoint) =>
  identifyShape(new Circle({
    ...topLeftOrigin,
    left: pointer.x,
    top: pointer.y,
    radius: 100,
    fill: "#aabbcc",
  }));

export const createLine = (pointer: ShapePoint) =>
  identifyShape(new Line(
    [pointer.x, pointer.y, pointer.x + 100, pointer.y + 100],
    {
      ...topLeftOrigin,
      stroke: "#aabbcc",
      strokeWidth: 2,
    }
  ));

export const createText = (pointer: ShapePoint, text: string) =>
  identifyShape(new IText(text, {
    ...topLeftOrigin,
    left: pointer.x,
    top: pointer.y,
    fill: "#aabbcc",
    fontFamily: "Helvetica",
    fontSize: 36,
    fontWeight: "400",
  }));

export const createSpecificShape = (
  shapeType: string,
  pointer: ShapePoint
) => {
  switch (shapeType) {
    case "rectangle":
      return createRectangle(pointer);

    case "triangle":
      return createTriangle(pointer);

    case "circle":
      return createCircle(pointer);

    case "line":
      return createLine(pointer);

    case "text":
      return createText(pointer, "Tap to Type");

    default: {
      const shape = extraShapes.find(({ value }) => value === shapeType);
      if (!shape) return null;

      return identifyShape(new Path(shape.path, {
        ...topLeftOrigin,
        left: pointer.x,
        top: pointer.y,
        fill: "#aabbcc",
        stroke: "#344552",
        strokeWidth: 3,
        strokeUniform: true,
        strokeLineJoin: "round",
      }));
    }
  }
};

export const handleImageUpload = ({
  file,
  canvas,
  syncShapeInStorage,
}: ImageUpload) => {
  const targetCanvas = canvas.current;
  if (!targetCanvas) return;

  const reader = new FileReader();

  reader.onload = async () => {
    if (typeof reader.result !== "string" || canvas.current !== targetCanvas) return;

    let image: FabricImage;
    try {
      image = await FabricImage.fromURL(reader.result, {}, topLeftOrigin);
    } catch {
      return;
    }

    if (canvas.current !== targetCanvas) {
      image.dispose();
      return;
    }

    image.scaleToWidth(200);
    image.scaleToHeight(200);
    identifyShape(image);

    targetCanvas.add(image);
    syncShapeInStorage(image);
    targetCanvas.requestRenderAll();
  };

  reader.readAsDataURL(file);
};

export const modifyShape = ({
  canvas,
  property,
  value,
  activeObjectRef,
  syncShapeInStorage,
}: ModifyShape) => {
  const selectedElement = canvas.getActiveObject();

  if (!selectedElement || selectedElement instanceof ActiveSelection) return;

  // if  property is width or height, set the scale of the selected element
  if (selectedElement instanceof Path && (property === "width" || property === "height")) {
    const dimension = Number(value);
    if (!Number.isFinite(dimension) || dimension <= 0 || !selectedElement[property]) return;
    selectedElement.set(property === "width" ? "scaleX" : "scaleY", dimension / selectedElement[property]);
  } else if (property === "width") {
    selectedElement.set("scaleX", 1);
    selectedElement.set("width", value);  
  } else if (property === "height") {
    selectedElement.set("scaleY", 1);
    selectedElement.set("height", value);
  } else {
    if (selectedElement[property as keyof object] === value) return;
    selectedElement.set(property as keyof object, value);
  }

  // set selectedElement to activeObjectRef
  activeObjectRef.current = selectedElement;

  syncShapeInStorage(selectedElement);
};

export const bringElement = ({
  canvas,
  direction,
  syncShapeInStorage,
}: ElementDirection) => {
  if (!canvas) return;

  // get the selected element. If there is no selected element or there are more than one selected element, return
  const selectedElement = canvas.getActiveObject();

  if (!selectedElement || selectedElement instanceof ActiveSelection) return;

  // bring the selected element to the front
  if (direction === "front") {
    canvas.bringObjectToFront(selectedElement);
  } else if (direction === "back") {
    canvas.sendObjectToBack(selectedElement);
  }

  // canvas.renderAll();
  syncShapeInStorage(selectedElement);

  // re-render all objects on the canvas
};
