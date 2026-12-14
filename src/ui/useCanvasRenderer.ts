import { useLayoutEffect, useRef, type RefObject } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";
import type { I2dSize } from "@/graphics/types/geometry.types";

import { dprScale } from "@/graphics/dprScale";
import { get2dCtx } from "@/graphics/get2dCtx";
import { drawRect } from "@/graphics/rect/drawRect";

interface IUseCanvasRendererProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  rectsData: IRectangle[];
  canvasSize: I2dSize;
}
type TUseCanvasRenderer = (props: IUseCanvasRendererProps) => { requestRender: () => void };

export const useCanvasRenderer: TUseCanvasRenderer = ({ canvasRef, rectsData, canvasSize }) => {
  const ctxRef = useRef<CanvasRenderingContext2D>(null);
  const reqIdRef = useRef<number>(null);
  const renderRef = useRef(() => {
    if (!ctxRef.current) return;
    ctxRef.current.clearRect(0, 0, canvasSize.w, canvasSize.h);
    for (const rect of rectsData) drawRect(ctxRef.current, rect);
  });

  const requestRender = () => {
    if (reqIdRef.current !== null) return;

    reqIdRef.current = requestAnimationFrame(() => {
      renderRef.current();
      reqIdRef.current = null;
    });
  };

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    ctxRef.current = get2dCtx(canvas);
    dprScale(ctxRef.current, canvasSize);
    renderRef.current(); // первичная отрисовка

    return () => {
      if (reqIdRef.current) cancelAnimationFrame(reqIdRef.current);
    };
  }, [canvasSize, canvasRef]);

  return { requestRender };
};
