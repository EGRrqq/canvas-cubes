import { createMoveTool } from "@/graphics/navigation/moveTool";
import type { ITool } from "@/graphics/types/tool.types";
import React, { useRef } from "react";
import { toCanvasPoint } from "./toCanvasPoint";
import { getRectAtPoint } from "@/graphics/rect/rectHitTest";
import type { IRectangle } from "@/graphics/rect/rect.types";

interface IPointerMove {
  onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLCanvasElement>) => boolean;
  onPointerUp: (e: React.PointerEvent<HTMLCanvasElement>) => void;
}
type TUseMoveRect = (rects: IRectangle[]) => IPointerMove;

/** хук для перемещения любого объекта на канвасе,
 * пока сильно завязан с прямоугольником :
 * - todo: убрать зависимость на прямоугольниках rects: IRectangle[], IRectangle
 * - todo: getRectAtPoint должна замениться на общую проп функцию для определения таргета
 */
export const useMoveRect: TUseMoveRect = (rects) => {
  // dragTargetShapeRef может быть true только если e.target действительно canvas
  const dragTargetShapeRef = useRef<IRectangle>(null);
  const isHoveredShapePrevRef = useRef<boolean>(false);
  const moveToolRef = useRef<ITool>(createMoveTool());

  const getTargetPointData = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const mousePoint = toCanvasPoint(e.currentTarget, { x: e.clientX, y: e.clientY });
    const targetShape = getRectAtPoint(mousePoint, rects);

    return { mousePoint, targetShape };
  };

  // обрабатываем drag состояние на клик по shape
  const onPointerDown: IPointerMove["onPointerDown"] = (e) => {
    if (!(e.currentTarget instanceof HTMLCanvasElement))
      throw new TypeError(`${e.currentTarget} не является HTMLCanvasElement`);

    const { mousePoint: clickPoint, targetShape } = getTargetPointData(e);

    if (targetShape) {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragTargetShapeRef.current = targetShape;
      moveToolRef.current.onStart(clickPoint, dragTargetShapeRef.current.point);

      e.currentTarget.style.cursor = "move";
    }
  };

  // обрабатываем drag и hover состояние на move по shape
  const onPointerMove: IPointerMove["onPointerMove"] = (e) => {
    const { mousePoint, targetShape } = getTargetPointData(e);

    // обрабатываем drag состояние, т.к. dragTargetShapeRef.current устанавливается только в onPointerDown при клике
    if (dragTargetShapeRef.current) {
      e.currentTarget.style.cursor = "move";
      return moveToolRef.current.onMove(mousePoint, dragTargetShapeRef.current.point);
    }

    // обрабатываем hover состояние
    const isHoveredShapeNow = !!targetShape;
    if (isHoveredShapeNow !== isHoveredShapePrevRef.current) {
      isHoveredShapePrevRef.current = isHoveredShapeNow;
      e.currentTarget.style.cursor = isHoveredShapeNow ? "pointer" : "default";
    }

    return false;
  };

  // обрабатываем drag и hover состояние на end по shape
  const onPointerUp: IPointerMove["onPointerUp"] = (e) => {
    if (!dragTargetShapeRef.current) return;

    // обрабатываем drag состояние
    e.currentTarget.releasePointerCapture(e.pointerId);
    moveToolRef.current.onEnd();
    dragTargetShapeRef.current = null;

    // обрабатываем hover состояние, чтобы корректно обновить курсор (c учетом переноса за край канваса)
    const { targetShape } = getTargetPointData(e);
    isHoveredShapePrevRef.current = !!targetShape;
    e.currentTarget.style.cursor = targetShape ? "pointer" : "default";
  };

  return { onPointerDown, onPointerMove, onPointerUp };
};
