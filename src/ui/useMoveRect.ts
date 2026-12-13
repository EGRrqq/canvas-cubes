import { createMoveTool } from "@/graphics/navigation/moveTool";
import { clampShapeBounds } from "@/graphics/navigation/clampShapeBounds";
import type { ITool } from "@/graphics/types/tool.types";
import React, { useRef } from "react";
import { toCanvasPoint } from "./toCanvasPoint";
import { getRectAtPoint } from "@/graphics/rect/rectHitTest";
import type { IRectangle } from "@/graphics/rect/rect.types";
import type { I2dPoint, IBoundingRect } from "@/graphics/types/geometry.types";
import { getRenderedPadding } from "@/graphics/rect/getRenderedPadding";

interface IPointerMove {
  onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLCanvasElement>) => boolean;
  onPointerUp: (e: React.PointerEvent<HTMLCanvasElement>) => void;
}
type TUseMoveRect = (rects: IRectangle[], canvasBound?: IBoundingRect) => IPointerMove;

/** хук для перемещения любого объекта на канвасе,
 * пока сильно завязан с прямоугольником:
 * - todo: убрать зависимость на прямоугольниках rects: IRectangle[], IRectangle
 * - todo: getRectAtPoint должна замениться на общую проп функцию для определения таргета
 * @param {IRectangle[]} rects данные по объектам на канвасе
 * @param {IBoundingRect} [canvasBounds] size и origin point канваса, также является флагом - если передали границы, то зажимаем фигуры в рамках bounds
 * @returns {IPointerMove}
 */
export const useMoveRect: TUseMoveRect = (rects, canvasBounds) => {
  // dragTargetShapeRef может быть true только если e.target действительно canvas
  const dragTargetShapeRef = useRef<IRectangle>(null);
  const isHoveredShapePrevRef = useRef<boolean>(false);
  const moveToolRef = useRef<ITool>(createMoveTool());

  const resolvePointerTarget = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const mousePoint = toCanvasPoint(e.currentTarget, { x: e.clientX, y: e.clientY });
    const targetShape = getRectAtPoint(mousePoint, rects);

    return { mousePoint, targetShape };
  };

  // обрабатываем drag состояние на клик по shape
  const onPointerDown: IPointerMove["onPointerDown"] = (e) => {
    const { mousePoint: clickPoint, targetShape } = resolvePointerTarget(e);

    if (targetShape) {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragTargetShapeRef.current = targetShape;
      moveToolRef.current.onStart(clickPoint, {
        x: dragTargetShapeRef.current.x,
        y: dragTargetShapeRef.current.y,
      });

      e.currentTarget.style.cursor = "move";
    }
  };

  // обрабатываем drag и hover состояние на move по shape
  const onPointerMove: IPointerMove["onPointerMove"] = (e) => {
    const { mousePoint, targetShape } = resolvePointerTarget(e);
    const dragShape = dragTargetShapeRef.current;

    // обрабатываем hover состояние
    if (!dragShape) {
      const isHoveredShapeNow = !!targetShape;
      if (isHoveredShapeNow !== isHoveredShapePrevRef.current) {
        isHoveredShapePrevRef.current = isHoveredShapeNow;
        e.currentTarget.style.cursor = isHoveredShapeNow ? "pointer" : "default";
      }

      return false;
    }

    // обрабатываем drag состояние, т.к. dragShape устанавливается только в onPointerDown при клике
    {
      e.currentTarget.style.cursor = "move";
      const movedRawPoint = moveToolRef.current.onMove(mousePoint, {
        x: dragShape.x,
        y: dragShape.y,
      });
      if (!movedRawPoint) return false;

      let resolvedPoint: I2dPoint = movedRawPoint;
      if (canvasBounds) {
        const strokePadding = getRenderedPadding(dragShape.drawMode, dragShape.strokeWidth);
        const clampedVisualPoint = clampShapeBounds({
          targetBounds: canvasBounds,
          // смещаем origin point на padding
          movedPoint: {
            x: movedRawPoint.x - strokePadding,
            y: movedRawPoint.y - strokePadding,
          },
          // прибавляем грани (padding) к текущей площади
          shapeSize: {
            w: dragShape.w + strokePadding * 2,
            h: dragShape.h + strokePadding * 2,
          },
        });

        resolvedPoint = {
          x: clampedVisualPoint.x + strokePadding,
          y: clampedVisualPoint.y + strokePadding,
        };
      }

      dragShape.x = resolvedPoint.x;
      dragShape.y = resolvedPoint.y;

      return true;
    }
  };

  // обрабатываем drag и hover состояние на end по shape
  const onPointerUp: IPointerMove["onPointerUp"] = (e) => {
    if (!dragTargetShapeRef.current) return;

    // обрабатываем drag состояние
    e.currentTarget.releasePointerCapture(e.pointerId);
    moveToolRef.current.onEnd();
    dragTargetShapeRef.current = null;

    // обрабатываем hover состояние, чтобы корректно обновить курсор (c учетом переноса за край канваса)
    const { targetShape } = resolvePointerTarget(e);
    isHoveredShapePrevRef.current = !!targetShape;
    e.currentTarget.style.cursor = targetShape ? "pointer" : "default";
  };

  return { onPointerDown, onPointerMove, onPointerUp };
};
