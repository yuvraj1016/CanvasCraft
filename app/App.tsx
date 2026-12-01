"use client";

import Loader from "@/components/Loader";
import type { JsonObject } from "@liveblocks/client";
import { ActiveSelection, IText, type Canvas, type FabricObject } from "fabric";
import { useEffect, useRef, useState } from "react";

import { useHistory, useMutation, useRedo, useStorage, useUndo } from "@/liveblocks.config";
import {
  handleCanvasMouseMove,
  handleCanvasMouseDown,
  handleCanvasMouseUp,
  handleCanvasObjectModified,
  handleCanvasObjectMoving,
  handleCanvasObjectScaling,
  handleCanvasSelectionCreated,
  handleCanvasZoom,
  handlePathCreated,
  handleResize,
  initializeFabric,
  fitBoard,
  snapCoordinate,
  snapPoint,
  zoomBoard,
  renderCanvas,
} from "@/lib/canvas";
import { orderedLayers, type LayerSettings } from "@/lib/board-layers";
import { handleDelete, handleKeyDown } from "@/lib/key-events";
import { LeftSidebar, Live, Navbar, RightSidebar } from "@/components/index";
import { handleImageUpload } from "@/lib/shapes";
import { defaultNavElement } from "@/constants";
import type { ActiveElement, Attributes, ShapeDrawing } from "@/types/type";

const Home = () => {
  /**
   * useUndo and useRedo are hooks provided by Liveblocks that allow you to
   * undo and redo mutations.
   *
   * useUndo: https://liveblocks.io/docs/api-reference/liveblocks-react#useUndo
   * useRedo: https://liveblocks.io/docs/api-reference/liveblocks-react#useRedo
   */
  const snapGrid = useRef(false);
  const [snapEnabled, setSnapEnabled] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [boardReady, setBoardReady] = useState(false);
  const history = useHistory();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const undo = useUndo();
  const redo = useRedo();

  /**
   * useStorage is a hook provided by Liveblocks that allows you to store
   * data in a key-value store and automatically sync it with other users
   * i.e., subscribes to updates to that selected data
   *
   * useStorage: https://liveblocks.io/docs/api-reference/liveblocks-react#useStorage
   *
   * Over here, we are storing the canvas objects in the key-value store.
   */
  const canvasObjects = useStorage((root) => root.canvasObjects);
  const layers = useStorage((root) => root.layers);
  const updateLayer = useMutation(({ storage }, id: string, patch: LayerSettings) => {
    if (!storage.get("canvasObjects").has(id)) return;
    const settings = storage.get("layers");
    settings.set(id, { ...settings.get(id), ...patch });
  }, []);
  const moveLayer = useMutation(({ storage }, id: string, direction: number) => {
    const settings = storage.get("layers");
    const ids = orderedLayers(storage.get("canvasObjects").toJSON(), settings.toJSON()).map(([key]) => key);
    const index = ids.indexOf(id);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= ids.length) return;
    [ids[index], ids[next]] = [ids[next], ids[index]];
    ids.forEach((key, order) => {
      const current = settings.get(key);
      if (current?.order !== order) settings.set(key, { ...current, order });
    });
  }, []);

  /**
   * canvasRef is a reference to the canvas element that we'll use to initialize
   * the fabric canvas.
   *
   * fabricRef is a reference to the fabric canvas that we use to perform
   * operations on the canvas. It's a copy of the created canvas so we can use
   * it outside the canvas event listeners.
   */
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<Canvas | null>(null);

  const drawingRef = useRef<ShapeDrawing | null>(null);

  /**
   * selectedShapeRef is a reference to the shape that the user has selected.
   * For example, if the user has selected the rectangle shape, then this will
   * be set to "rectangle".
   *
   * We're using refs here because we want to access these variables inside the
   * event listeners. We don't want to lose the values of these variables when
   * the component re-renders. Refs help us with that.
   */
  const selectedShapeRef = useRef(defaultNavElement.value);

  /**
   * activeObjectRef is a reference to the active/selected object in the canvas
   *
   * We want to keep track of the active object so that we can keep it in
   * selected form when user is editing the width, height, color etc
   * properties/attributes of the object.
   *
   * Since we're using live storage to sync shapes across users in real-time,
   * we have to re-render the canvas when the shapes are updated.
   * Due to this re-render, the selected shape is lost. We want to keep track
   * of the selected shape so that we can keep it selected when the
   * canvas re-renders.
   */
  const activeObjectRef = useRef<FabricObject | null>(null);
  const isEditingRef = useRef(false);

  /**
   * imageInputRef is a reference to the input element that we use to upload
   * an image to the canvas.
   *
   * We want image upload to happen when clicked on the image item from the
   * dropdown menu. So we're using this ref to trigger the click event on the
   * input element when the user clicks on the image item from the dropdown.
   */
  const imageInputRef = useRef<HTMLInputElement>(null);

  /**
   * activeElement is an object that contains the name, value and icon of the
   * active element in the navbar.
   */
  const [activeElement, setActiveElement] = useState<ActiveElement>(defaultNavElement);

  /**
   * elementAttributes is an object that contains the attributes of the selected
   * element in the canvas.
   *
   * We use this to update the attributes of the selected element when the user
   * is editing the width, height, color etc properties/attributes of the
   * object.
   */
  const [elementAttributes, setElementAttributes] = useState<Attributes>({
    width: "",
    height: "",
    fontSize: "",
    fontFamily: "",
    fontWeight: "",
    fill: "#aabbcc",
    stroke: "#aabbcc",
  });

  /**
   * deleteShapeFromStorage is a mutation that deletes a shape from the
   * key-value store of liveblocks.
   * useMutation is a hook provided by Liveblocks that allows you to perform
   * mutations on liveblocks data.
   *
   * useMutation: https://liveblocks.io/docs/api-reference/liveblocks-react#useMutation
   * delete: https://liveblocks.io/docs/api-reference/liveblocks-client#LiveMap.delete
   * get: https://liveblocks.io/docs/api-reference/liveblocks-client#LiveMap.get
   *
   * We're using this mutation to delete a shape from the key-value store when
   * the user deletes a shape from the canvas.
   */
  const deleteShapeFromStorage = useMutation(({ storage }, shapeId) => {
    /**
     * canvasObjects is a Map that contains all the shapes in the key-value.
     * Like a store. We can create multiple stores in liveblocks.
     *
     * delete: https://liveblocks.io/docs/api-reference/liveblocks-client#LiveMap.delete
     */
    const canvasObjects = storage.get("canvasObjects");
    canvasObjects.delete(shapeId);
    storage.get("layers").delete(shapeId);
  }, []);

  /**
   * deleteAllShapes is a mutation that deletes all the shapes from the
   * key-value store of liveblocks.
   *
   * delete: https://liveblocks.io/docs/api-reference/liveblocks-client#LiveMap.delete
   * get: https://liveblocks.io/docs/api-reference/liveblocks-client#LiveMap.get
   *
   * We're using this mutation to delete all the shapes from the key-value store when the user clicks on the reset button.
   */
  const deleteAllShapes = useMutation(({ storage }) => {
    // get the canvasObjects store
    const canvasObjects = storage.get("canvasObjects");

    // if the store doesn't exist or is empty, return
    if (!canvasObjects || canvasObjects.size === 0) return true;

    // delete all the shapes from the store
    for (const [key, value] of canvasObjects.entries()) {
      canvasObjects.delete(key);
      storage.get("layers").delete(key);
    }

    // return true if the store is empty
    return canvasObjects.size === 0;
  }, []);

  /**
   * syncShapeInStorage is a mutation that syncs the shape in the key-value
   * store of liveblocks.
   *
   * We're using this mutation to sync the shape in the key-value store
   * whenever user performs any action on the canvas such as drawing, moving
   * editing, deleting etc.
   */
  const syncShapeInStorage = useMutation(({ storage }, object: FabricObject) => {
    if (object instanceof ActiveSelection && object.canvas) {
      const members = new Map(object.getObjects().map((member) => [member.objectId, member]));
      // Fabric's canvas serializer applies the active selection's transform to its children.
      const shapes = object.canvas.toObject(["objectId"]).objects;
      for (const shape of shapes) {
        const member = members.get(shape.objectId);
        if (member && member.objectId) {
          shape.type = member instanceof IText ? "i-text" : member.type;
          storage.get("canvasObjects").set(member.objectId, shape);
        }
      }
      return;
    }
    const { objectId } = object;
    if (!objectId) return;

    /**
     * Turn Fabric object (kclass) into JSON format so that we can store it in the
     * key-value store.
     */
    const shapeData: JsonObject = object.toObject(["objectId"]);
    // Retain the type names used by existing rooms and older editor clients.
    shapeData.type = object instanceof IText ? "i-text" : object.type;

    const canvasObjects = storage.get("canvasObjects");
    /**
     * set is a method provided by Liveblocks that allows you to set a value
     *
     * set: https://liveblocks.io/docs/api-reference/liveblocks-client#LiveMap.set
     */
    canvasObjects.set(objectId, shapeData);
  }, []);

  const handleActiveElement = (element: ActiveElement) => {
    const canvas = fabricRef.current;
    const value = element?.value;
    const isAction =
      value === "reset" || value === "delete" || value === "image" || value === "comments";
    const nextTool = isAction || !element ? defaultNavElement : element;

    if (value === "reset" && !window.confirm("Clear all shapes on this board for everyone?")) return;
    if (drawingRef.current) history.resume();
    drawingRef.current = null;
    selectedShapeRef.current = nextTool.value;
    setActiveElement(nextTool);

    if (canvas) {
      canvas.isDrawingMode = nextTool.value === "freeform";
      canvas.selection = nextTool.value === defaultNavElement.value;
    }

    switch (value) {
      case "reset":
        deleteAllShapes();
        canvas?.clear();
        break;

      case "delete":
        if (canvas) handleDelete(canvas, deleteShapeFromStorage);
        break;

      case "image":
        imageInputRef.current?.click();
        break;
    }
  };

  useEffect(() => {
    // initialize the fabric canvas
    const canvas = initializeFabric({
      canvasRef,
      fabricRef,
    });

    /**
     * listen to the mouse down event on the canvas which is fired when the
     * user clicks on the canvas
     *
     * Event inspector: http://fabricjs.com/events
     * Event list: http://fabricjs.com/docs/Canvas.html#fire
     */
    canvas.on("mouse:down", (options) => {
      handleCanvasMouseDown({
        options: snapGrid.current ? { ...options, scenePoint: snapPoint(options.scenePoint) } : options,
        canvas,
        selectedShapeRef,
        drawingRef,
      });
      if (drawingRef.current) history.pause();
    });

    /**
     * listen to the mouse move event on the canvas which is fired when the
     * user moves the mouse on the canvas
     *
     * Event inspector: http://fabricjs.com/events
     * Event list: http://fabricjs.com/docs/Canvas.html#fire
     */
    canvas.on("mouse:move", (options) => {
      handleCanvasMouseMove({
        options: snapGrid.current ? { ...options, scenePoint: snapPoint(options.scenePoint) } : options,
        canvas,
        drawingRef,
        syncShapeInStorage,
      });
    });

    /**
     * listen to the mouse up event on the canvas which is fired when the
     * user releases the mouse on the canvas
     *
     * Event inspector: http://fabricjs.com/events
     * Event list: http://fabricjs.com/docs/Canvas.html#fire
     */
    canvas.on("mouse:up", (options) => {
      const wasDrawing = Boolean(drawingRef.current);
      handleCanvasMouseUp({
        options: snapGrid.current ? { ...options, scenePoint: snapPoint(options.scenePoint) } : options,
        canvas,
        drawingRef,
        activeObjectRef,
        selectedShapeRef,
        syncShapeInStorage,
        setActiveElement,
      });
      if (wasDrawing && !drawingRef.current) history.resume();
    });

    /**
     * listen to the path created event on the canvas which is fired when
     * the user creates a path on the canvas using the freeform drawing
     * mode
     *
     * Event inspector: http://fabricjs.com/events
     * Event list: http://fabricjs.com/docs/Canvas.html#fire
     */
    canvas.on("path:created", (options) => {
      handlePathCreated({
        options,
        syncShapeInStorage,
      });
    });

    /**
     * listen to the object modified event on the canvas which is fired
     * when the user modifies an object on the canvas. Basically, when the
     * user changes the width, height, color etc properties/attributes of
     * the object or moves the object on the canvas.
     *
     * Event inspector: http://fabricjs.com/events
     * Event list: http://fabricjs.com/docs/Canvas.html#fire
     */
    canvas.on("object:modified", (options) => {
      handleCanvasObjectModified({
        options,
        syncShapeInStorage,
      });
    });

    /**
     * listen to the object moving event on the canvas which is fired
     * when the user moves an object on the canvas.
     *
     * Event inspector: http://fabricjs.com/events
     * Event list: http://fabricjs.com/docs/Canvas.html#fire
     */
    canvas?.on("object:moving", (options) => {
      if (snapGrid.current) {
        const { target } = options;
        target.set({ left: snapCoordinate(target.left), top: snapCoordinate(target.top) });
      }
      handleCanvasObjectMoving({
        options,
      });
    });

    /**
     * listen to the selection created event on the canvas which is fired
     * when the user selects an object on the canvas.
     *
     * Event inspector: http://fabricjs.com/events
     * Event list: http://fabricjs.com/docs/Canvas.html#fire
     */
    const updateSelection = () => {
      const selected = canvas.getActiveObjects();
      setSelectedIds(selected.flatMap((object) => object.objectId ? [object.objectId] : []));
      activeObjectRef.current = selected.length === 1 ? selected[0] : null;
      handleCanvasSelectionCreated({ selected, isEditingRef, setElementAttributes });
    };
    canvas.on("selection:created", updateSelection);
    canvas.on("selection:updated", updateSelection);
    canvas.on("selection:cleared", updateSelection);

    /**
     * listen to the scaling event on the canvas which is fired when the
     * user scales an object on the canvas.
     *
     * Event inspector: http://fabricjs.com/events
     * Event list: http://fabricjs.com/docs/Canvas.html#fire
     */
    canvas.on("object:scaling", (options) => {
      handleCanvasObjectScaling({
        options,
        setElementAttributes,
      });
    });

    /**
     * listen to the mouse wheel event on the canvas which is fired when
     * the user scrolls the mouse wheel on the canvas.
     *
     * Event inspector: http://fabricjs.com/events
     * Event list: http://fabricjs.com/docs/Canvas.html#fire
     */
    canvas.on("mouse:wheel", (options) => {
      setZoom(handleCanvasZoom({ options, canvas }));
    });

    const onResize = () => handleResize({ canvas });
    const onKeyDown = (e: KeyboardEvent) =>
      handleKeyDown({
        e,
        canvas,
        undo,
        redo,
        syncShapeInStorage,
        deleteShapeFromStorage,
      });

    const endInterruptedDrawing = () => {
      if (!drawingRef.current) return;
      drawingRef.current = null;
      history.resume();
    };
    window.addEventListener("blur", endInterruptedDrawing);
    window.addEventListener("pointercancel", endInterruptedDrawing);
    const observer = new ResizeObserver(onResize);
    const board = canvas.wrapperEl.parentElement;
    if (board) observer.observe(board);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      endInterruptedDrawing();
      window.removeEventListener("blur", endInterruptedDrawing);
      window.removeEventListener("pointercancel", endInterruptedDrawing);
      observer.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      drawingRef.current = null;
      fabricRef.current = null;
      void canvas.dispose();
    };
  }, [deleteShapeFromStorage, history, redo, syncShapeInStorage, undo]);

  // render the canvas when the canvasObjects from live storage changes
  useEffect(() => {
    const controller = new AbortController();
    void renderCanvas({
      fabricRef,
      canvasObjects,
      layers,
      activeObjectRef,
      drawingRef,
      signal: controller.signal,
    }).then(() => {
      if (!controller.signal.aborted) setBoardReady(true);
    });
    return () => controller.abort();
  }, [canvasObjects, layers]);

  return (
    <main className='flex h-dvh flex-col overflow-hidden'>
      {!boardReady && <div className="fixed inset-0 z-50"><Loader /></div>}
      <Navbar
        zoom={zoom}
        onZoom={(factor) => {
          const canvas = fabricRef.current;
          if (canvas) setZoom(zoomBoard(canvas, canvas.getZoom() * factor));
        }}
        onFit={() => {
          if (fabricRef.current) setZoom(fitBoard(fabricRef.current));
        }}
        snapEnabled={snapEnabled}
        onToggleSnap={() => {
          snapGrid.current = !snapGrid.current;
          setSnapEnabled(snapGrid.current);
        }}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((visible) => !visible)}
        imageInputRef={imageInputRef}
        activeElement={activeElement}
        handleImageUpload={(event) => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          if (!file) return;

          handleImageUpload({ file, canvas: fabricRef, syncShapeInStorage });
          input.value = "";
        }}
        handleActiveElement={handleActiveElement}
      />

      <section className='relative flex min-h-0 flex-1'>
        <LeftSidebar
          allShapes={orderedLayers(canvasObjects, layers).reverse()}
          settings={layers}
          onUpdate={updateLayer}
          onMove={moveLayer}
          selectedIds={selectedIds}
          onSelect={(id) => {
            const canvas = fabricRef.current;
            const object = canvas?.getObjects().find((item) => item.objectId === id);
            if (!canvas || !object?.selectable) return;
            handleActiveElement(defaultNavElement);
            isEditingRef.current = false;
            canvas.setActiveObject(object);
            canvas.requestRenderAll();
          }}
        />

        <Live showGrid={showGrid} canvasRef={canvasRef} undo={undo} redo={redo} />

        <RightSidebar
          elementAttributes={elementAttributes}
          setElementAttributes={setElementAttributes}
          fabricRef={fabricRef}
          isEditingRef={isEditingRef}
          activeObjectRef={activeObjectRef}
          syncShapeInStorage={syncShapeInStorage}
        />
      </section>
    </main>
  );
};

export default Home;
