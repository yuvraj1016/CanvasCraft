import { jsPDF } from "jspdf";
import { twMerge } from "tailwind-merge";
import { type ClassValue, clsx } from "clsx";

const adjectives = [
  "Happy",
  "Creative",
  "Energetic",
  "Lively",
  "Dynamic",
  "Radiant",
  "Joyful",
  "Vibrant",
  "Cheerful",
  "Sunny",
  "Sparkling",
  "Bright",
  "Shining",
];

const animals = [
  "Dolphin",
  "Tiger",
  "Elephant",
  "Penguin",
  "Kangaroo",
  "Panther",
  "Lion",
  "Cheetah",
  "Giraffe",
  "Hippopotamus",
  "Monkey",
  "Panda",
  "Crocodile",
];

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateRandomName(): string {
  const randomAdjective =
    adjectives[Math.floor(Math.random() * adjectives.length)];
  const randomAnimal = animals[Math.floor(Math.random() * animals.length)];

  return `${randomAdjective} ${randomAnimal}`;
}

export const getShapeInfo = (shapeType: string) => {
  switch (shapeType) {
    case "rect":
      return {
        icon: "/assets/rectangle.svg",
        name: "Rectangle",
      };

    case "circle":
      return {
        icon: "/assets/circle.svg",
        name: "Circle",
      };

    case "triangle":
      return {
        icon: "/assets/triangle.svg",
        name: "Triangle",
      };

    case "line":
      return {
        icon: "/assets/line.svg",
        name: "Line",
      };

    case "i-text":
      return {
        icon: "/assets/text.svg",
        name: "Text",
      };

    case "image":
      return {
        icon: "/assets/image.svg",
        name: "Image",
      };

    case "freeform":
      return {
        icon: "/assets/freeform.svg",
        name: "Free Drawing",
      };

    default:
      return {
        icon: "/assets/rectangle.svg",
        name: shapeType,
      };
  }
};

export const exportToPdf = async () => {
  const canvas = document.querySelector<HTMLCanvasElement>("#canvas canvas.lower-canvas");

  if (!canvas?.width || !canvas.height) return;

  const { width, height } = canvas;
  const board = canvas.toDataURL();
  const logo = new window.Image();
  logo.src = "/icon.svg";
  await logo.decode();

  const raster = document.createElement("canvas");
  raster.width = raster.height = 128;
  const context = raster.getContext("2d");
  if (!context) throw new Error("Could not render the PDF logo.");
  context.drawImage(logo, 0, 0, raster.width, raster.height);

  const logoSize = Math.min(32, width / 3);
  const padding = 10;
  const pageHeight = height + logoSize + padding * 2;
  const doc = new jsPDF({
    orientation: width >= pageHeight ? "landscape" : "portrait",
    unit: "px",
    format: [width, pageHeight],
  });

  doc.addImage(board, "PNG", 0, 0, width, height);
  doc.addImage(raster.toDataURL(), "PNG", width - logoSize - padding, height + padding, logoSize, logoSize);
  doc.save("canvas.pdf");
};
