import type { RightSidebarProps } from "@/types/type";
import { modifyShape } from "@/lib/shapes";

import FloatingPanel from "./FloatingPanel";
import Text from "./settings/Text";
import Color from "./settings/Color";
import Export from "./settings/Export";
import Dimensions from "./settings/Dimensions";

export default function RightSidebar({
  elementAttributes,
  setElementAttributes,
  fabricRef,
  activeObjectRef,
  isEditingRef,
  syncShapeInStorage,
}: RightSidebarProps) {
  function handleInputChange(property: string, value: string) {
    const canvas = fabricRef.current;
    if (!canvas) return;

    if (property === "width" || property === "height") isEditingRef.current = true;
    setElementAttributes((prev) => ({ ...prev, [property]: value }));
    modifyShape({ canvas, property, value, activeObjectRef, syncShapeInStorage });
  }

  return (
    <FloatingPanel title="Design" side="right">
      <Dimensions
        isEditingRef={isEditingRef}
        width={elementAttributes.width}
        height={elementAttributes.height}
        handleInputChange={handleInputChange}
      />
      <Color attribute={elementAttributes.fill} attributeType="fill" handleInputChange={handleInputChange} />
      <Color attribute={elementAttributes.stroke} attributeType="stroke" handleInputChange={handleInputChange} />
      {elementAttributes.fontFamily && (
        <Text
          fontFamily={elementAttributes.fontFamily}
          fontSize={elementAttributes.fontSize}
          fontWeight={elementAttributes.fontWeight}
          handleInputChange={handleInputChange}
        />
      )}
      <Export />
    </FloatingPanel>
  );
}
