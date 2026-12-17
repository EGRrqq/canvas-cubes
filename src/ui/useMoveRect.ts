import React, { useRef } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";
import type { IBoundingRect } from "@/graphics/types/geometry.types";
import type { ITool } from "@/graphics/types/tool.types";

import { createMoveTool } from "@/graphics/navigation/moveTool";
import { resolveCollisions } from "@/graphics/navigation/resolveCollisions";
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
  canvasBounds?: IBoundingRect;
}) => IPointerMove;

const toPadded = (r: IRectangle): IBoundingRect => {
  const pad = getRenderedPadding(r.drawMode, r.strokeWidth);
  return { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 };
};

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

    // желаемая delta относительно текущей позиции
    const wantedDx = movedRawPoint.x - dragShape.x;
    const wantedDy = movedRawPoint.y - dragShape.y;

    // padding учитывает обводку: визуальные границы не должны пересекаться
    const mover = toPadded(dragShape);
    const obstacles: IBoundingRect[] = [];
    for (const r of rects) {
      if (r.id !== dragShape.id) obstacles.push(toPadded(r));
    }

    const { x: dx, y: dy } = resolveCollisions({
      mover,
      obstacles,
      bounds: canvasBounds,
      x: wantedDx,
      y: wantedDy,
    });

    dragShape.x = dragShape.x + dx;
    dragShape.y = dragShape.y + dy;

    // считаем offset от фактической позиции, чтобы обратное движение начиналось сразу (без "мёртвой зоны" до возврата курсора к старому grab-point).
    if (dx !== wantedDx || dy !== wantedDy) {
      moveToolRef.current.onStart(mousePoint, { x: dragShape.x, y: dragShape.y });
    }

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
