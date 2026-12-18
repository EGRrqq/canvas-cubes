import React, { useRef } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";
import type { IBoundingRect, I2dPoint } from "@/graphics/types/geometry.types";
import type { ITool } from "@/graphics/types/tool.types";

import { createMoveTool } from "@/graphics/navigation/moveTool";
import { resolveCollisions } from "@/graphics/navigation/resolveCollisions";
import {
  getRectGroupMembers,
  getSnapDelta,
  mergeGroupsOnContact,
  toPaddedBounds,
} from "@/graphics/rect/groupRects";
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
  snapRadius?: number;
  onGroupChange?: () => void;
}) => IPointerMove;

/** хук для перемещения любого объекта на канвасе,
 * пока сильно завязан с прямоугольником:
 * - todo: убрать зависимость на прямоугольниках rects: IRectangle[], IRectangle
 * - todo: getRectAtPoint должна замениться на общую проп функцию для определения таргета
 */
export const useMoveRect: TUseMoveRect = ({
  rects,
  setSelectedId,
  canvasBounds,
  snapRadius = 0,
  onGroupChange,
}) => {
  // dragShapeRef может быть true только если e.target действительно canvas
  const dragShapeRef = useRef<IRectangle | null>(null);
  const isHoveredPrevRef = useRef<boolean>(false);
  const moveToolRef = useRef<ITool>(createMoveTool());
  const lockedPointRef = useRef<I2dPoint | null>(null);
  const pointerLockWantedRef = useRef(false);

  const isPointerLocked = (canvas: HTMLCanvasElement) =>
    typeof document !== "undefined" && document.pointerLockElement === canvas;

  const getPointerData = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    let mousePoint: I2dPoint;

    if (isPointerLocked(canvas) && lockedPointRef.current) {
      lockedPointRef.current = {
        x: lockedPointRef.current.x + e.movementX,
        y: lockedPointRef.current.y + e.movementY,
      };
      mousePoint = lockedPointRef.current;
    } else {
      mousePoint = toCanvasPoint(canvas, { x: e.clientX, y: e.clientY });
      // если lock ещё не успел включиться, держим точку синхронизированной
      if (dragShapeRef.current) lockedPointRef.current = mousePoint;
    }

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
      lockedPointRef.current = mousePoint;
      moveToolRef.current.onStart(mousePoint, { x: targetShape.x, y: targetShape.y });
      setSelectedId(targetShape.id);
      e.currentTarget.style.cursor = "move";

      // если pointer lock включится после pointerup (быстрый клик), нужно сразу выйти, иначе клики по UI (палитра) будут уходить в canvas
      const canvas = e.currentTarget;
      if (canvas.requestPointerLock) {
        pointerLockWantedRef.current = true;
        void Promise.resolve(canvas.requestPointerLock())
          .then(() => {
            if (!pointerLockWantedRef.current && document.pointerLockElement === canvas) {
              document.exitPointerLock?.();
            }
          })
          .catch(() => {});
      }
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

    const groupMembers = getRectGroupMembers(rects, dragShape);
    const memberIds = new Set(groupMembers.map((r) => r.id));

    // группа двигается как единое целое: один mover = union bounds группы
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const m of groupMembers) {
      const p = toPaddedBounds(m);
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x + p.w > maxX) maxX = p.x + p.w;
      if (p.y + p.h > maxY) maxY = p.y + p.h;
    }
    const mover: IBoundingRect = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };

    const obstacles: IBoundingRect[] = [];
    for (const r of rects) {
      if (!memberIds.has(r.id)) obstacles.push(toPaddedBounds(r));
    }

    const { x: dx, y: dy } = resolveCollisions({
      mover,
      obstacles,
      bounds: canvasBounds,
      x: wantedDx,
      y: wantedDy,
    });

    let finalDx = dx;
    let finalDy = dy;

    // магнитное подтягивание: когда группа в пределах snapRadius от obstacle/bounds, дотягиваем её до контакта (если место свободно)
    if (snapRadius > 0) {
      const movedMover: IBoundingRect = {
        x: mover.x + dx,
        y: mover.y + dy,
        w: mover.w,
        h: mover.h,
      };
      const snap = getSnapDelta({
        mover: movedMover,
        obstacles,
        bounds: canvasBounds,
        snapRadius,
      });
      if (snap.x !== 0 || snap.y !== 0) {
        finalDx = dx + snap.x;
        finalDy = dy + snap.y;
      }
    }

    for (const m of groupMembers) {
      m.x = m.x + finalDx;
      m.y = m.y + finalDy;
    }

    // прилипание/объединение групп при контакте (snapRadius=0 => только контакт).
    const merged = mergeGroupsOnContact({
      allRects: rects,
      movedMembers: groupMembers,
      snapRadius,
    });
    if (merged) onGroupChange?.();

    // считаем offset от фактической позиции, чтобы обратное движение начиналось сразу (без "мёртвой зоны" до возврата курсора к старому grab-point).
    if (finalDx !== wantedDx || finalDy !== wantedDy) {
      moveToolRef.current.onStart(mousePoint, { x: dragShape.x, y: dragShape.y });
    }

    return true;
  };

  /** обрабатываем drag и hover состояние на end по shape */
  const onPointerUp: IPointerMove["onPointerUp"] = (e) => {
    if (!dragShapeRef.current) return;

    // drag
    e.currentTarget.releasePointerCapture(e.pointerId);
    pointerLockWantedRef.current = false;
    if (typeof document !== "undefined" && document.pointerLockElement === e.currentTarget) {
      document.exitPointerLock?.();
    }
    lockedPointRef.current = null;
    moveToolRef.current.onEnd();
    dragShapeRef.current = null;

    // hover, (c учетом переноса за край канваса)
    // после exitPointerLock используем clientX/Y (не lockedPoint)
    const hoverPoint = toCanvasPoint(e.currentTarget, { x: e.clientX, y: e.clientY });
    const targetShape = getRectAtPoint(hoverPoint, rects);
    isHoveredPrevRef.current = !!targetShape;
    e.currentTarget.style.cursor = targetShape ? "pointer" : "default";
  };

  return { onPointerDown, onPointerMove, onPointerUp };
};
