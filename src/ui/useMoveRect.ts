import React, { useRef } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";
import type { I2dPoint, IBoundingRect } from "@/graphics/types/geometry.types";
import type { ITool } from "@/graphics/types/tool.types";

import { clampShapeBounds } from "@/graphics/navigation/clampShapeBounds";
import { createMoveTool } from "@/graphics/navigation/moveTool";
import { getRenderedPadding } from "@/graphics/rect/getRenderedPadding";
import { getRectAtPoint } from "@/graphics/rect/rectHitTest";

import { toCanvasPoint } from "./toCanvasPoint";

interface IPointerMove {
  onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLCanvasElement>) => boolean;
  onPointerUp: (e: React.PointerEvent<HTMLCanvasElement>) => void;
}
type TUseMoveRect = (props: {
  rects: IRectangle[];
  setSelectedId: (id: IRectangle["id"] | null) => void;
  canvasBounds?: IBoundingRect; // size и origin point канваса, также является флагом - если передали границы, то зажимаем фигуры в рамках bounds
}) => IPointerMove;

/** хук для перемещения любого объекта на канвасе,
 * пока сильно завязан с прямоугольником:
 * - todo: убрать зависимость на прямоугольниках rects: IRectangle[], IRectangle
 * - todo: getRectAtPoint должна замениться на общую проп функцию для определения таргета
 */
export const useMoveRect: TUseMoveRect = ({ rects, setSelectedId, canvasBounds }) => {
  // dragShapeRef может быть true только если e.target действительно canvas
  const dragShapeRef = useRef<IRectangle | null>(null);
  const isHoveredPrevRef = useRef<boolean>(false);
  const moveToolRef = useRef<ITool>(createMoveTool());

  const getPointerData = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const mousePoint = toCanvasPoint(e.currentTarget, { x: e.clientX, y: e.clientY });
    const targetShape = getRectAtPoint(mousePoint, rects);

    return { mousePoint, targetShape };
  };

  /** обрабатываем drag состояние на клик по shape */
  const onPointerDown: IPointerMove["onPointerDown"] = (e) => {
    if (!(e.currentTarget instanceof HTMLCanvasElement)) return;
    const { mousePoint, targetShape } = getPointerData(e);

    if (targetShape) {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragShapeRef.current = targetShape;
      moveToolRef.current.onStart(mousePoint, { x: targetShape.x, y: targetShape.y });
      setSelectedId(targetShape.id);
      e.currentTarget.style.cursor = "move";
    } else {
      setSelectedId(null);
    }
  };

  /** обрабатываем drag и hover состояние на move по shape */
  const onPointerMove: IPointerMove["onPointerMove"] = (e) => {
    const { mousePoint, targetShape } = getPointerData(e);
    const dragShape = dragShapeRef.current;

    // hover
    if (!dragShape) {
      const isHovering = Boolean(targetShape);
      if (isHovering !== isHoveredPrevRef.current) {
        isHoveredPrevRef.current = isHovering;
        e.currentTarget.style.cursor = isHovering ? "pointer" : "default";
      }

      return false;
    }

    // drag, опциональная коллизия на грани канваса + корректной расчет фигуры с учетом stroke
    e.currentTarget.style.cursor = "move";
    const movedRawPoint = moveToolRef.current.onMove(mousePoint, {
      x: dragShape.x,
      y: dragShape.y,
    });
    if (!movedRawPoint) return false;

    let resolvedPoint: I2dPoint = movedRawPoint;
    if (canvasBounds) {
      const strokePadding = getRenderedPadding(dragShape.drawMode, dragShape.strokeWidth);
      const clampedPoint = clampShapeBounds({
        targetBounds: canvasBounds,
        // смещаем origin point на padding
        movedPoint: { x: movedRawPoint.x - strokePadding, y: movedRawPoint.y - strokePadding },
        // прибавляем грани (padding) к текущей площади
        shapeSize: { w: dragShape.w + strokePadding * 2, h: dragShape.h + strokePadding * 2 },
      });

      resolvedPoint = { x: clampedPoint.x + strokePadding, y: clampedPoint.y + strokePadding };
    }

    dragShape.x = resolvedPoint.x;
    dragShape.y = resolvedPoint.y;
    return true;
  };

  /** обрабатываем drag и hover состояние на end по shape */
  const onPointerUp: IPointerMove["onPointerUp"] = (e) => {
    if (!dragShapeRef.current) return;

    // drag
    e.currentTarget.releasePointerCapture(e.pointerId);
    moveToolRef.current.onEnd();
    dragShapeRef.current = null;

    // hover, (c учетом переноса за край канваса)
    const { targetShape } = getPointerData(e);
    isHoveredPrevRef.current = !!targetShape;
    e.currentTarget.style.cursor = targetShape ? "pointer" : "default";
  };

  return { onPointerDown, onPointerMove, onPointerUp };
};
