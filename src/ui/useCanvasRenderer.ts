import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";
import type { I2dSize } from "@/graphics/types/geometry.types";

import { dprScale } from "@/graphics/dprScale";
import { get2dCtx } from "@/graphics/get2dCtx";
import { drawRect } from "@/graphics/rect/drawRect";
import { getGroupBounds, getRectGroupMembers } from "@/graphics/rect/groupRects";

import { drawSelectionOverlay, SELECTION_DASH } from "./drawSelectionOverlay";

interface IUseCanvasRendererProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  rectsData: IRectangle[];
  canvasSize: I2dSize;
  selectedId: IRectangle["id"] | null;
}
type TUseCanvasRenderer = (props: IUseCanvasRendererProps) => { requestRender: () => void };
const DASH_PERIOD = SELECTION_DASH.reduce((a, b) => a + b, 0);

/** рендерер канваса: инициализирует 2d-контекст, рисует сцену и анимирует пунктирное выделение */
export const useCanvasRenderer: TUseCanvasRenderer = ({
  canvasRef,
  rectsData,
  canvasSize,
  selectedId,
}) => {
  const dashOffsetRef = useRef<number>(0);
  const ctxRef = useRef<CanvasRenderingContext2D>(null);
  const reqIdRef = useRef<number>(null);
  // latest-ref: обновляем в useEffect, не в рендере
  const renderRef = useRef<() => void>(() => {});

  const drawScene = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      ctx.clearRect(0, 0, canvasSize.w, canvasSize.h);
      for (const rect of rectsData) {
        drawRect(ctx, rect);
      }

      if (selectedId) {
        const selected = rectsData.find((r) => r.id === selectedId);
        if (selected) {
          const members = getRectGroupMembers(rectsData, selected);
          const bounds = getGroupBounds(members);
          if (bounds) {
            drawSelectionOverlay({
              ctx,
              rect: bounds,
              strokeLineDashOffset: dashOffsetRef.current,
            });
          }
        }
      }
    },
    [selectedId, canvasSize, rectsData],
  );

  const requestRender = useCallback(() => {
    if (reqIdRef.current !== null) return;

    reqIdRef.current = requestAnimationFrame(() => {
      renderRef.current();
      reqIdRef.current = null;
    });
  }, []);

  // latest ref обновляем в layout-эффекте до paint, чтобы первичная отрисовка ниже увидела актуальную функцию
  useLayoutEffect(() => {
    renderRef.current = () => {
      if (!ctxRef.current) return;
      drawScene(ctxRef.current);
    };
  }, [drawScene]);

  // инициализация контекста + первый кадр
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    ctxRef.current = get2dCtx(canvas);
    dprScale(ctxRef.current, canvasSize);
    renderRef.current(); // первичная отрисовка

    return () => {
      if (reqIdRef.current) {
        cancelAnimationFrame(reqIdRef.current);
        reqIdRef.current = null;
      }
    };
  }, [canvasSize, canvasRef]);

  // marching ants: пока есть выделение - крутим пунктир
  useEffect(() => {
    if (!selectedId) {
      dashOffsetRef.current = 0;
      requestRender();
      return;
    }

    let rafId: number;
    const tick = () => {
      dashOffsetRef.current = (dashOffsetRef.current + 0.5) % DASH_PERIOD;
      requestRender();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [selectedId, requestRender]);
  return { requestRender };
};
