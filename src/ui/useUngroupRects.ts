import { useCallback, useEffect, useRef, useState } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";
import type { IBoundingRect } from "@/graphics/types/geometry.types";

import { getRectGroupMembers } from "@/graphics/rect/groupRects";
import { clearGroupIds, scatterGroupMembers } from "@/graphics/rect/ungroupRects";

interface IUseUngroupRectsProps {
  rects: IRectangle[];
  bounds: IBoundingRect;
  snapRadius: number;
  requestRender: () => void;
  bumpGroupVersion: () => void;
}

type TUseUngroupRects = (props: IUseUngroupRectsProps) => {
  isUngroupAnimating: boolean;
  ungroupSelected: (selectedRect: IRectangle | null) => void;
};

const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;

/** хук для разгруппировки прямоугольников + короткую eased-анимацию разлёта */
export const useUngroupRects: TUseUngroupRects = ({
  rects,
  bounds,
  snapRadius,
  requestRender,
  bumpGroupVersion,
}) => {
  const [isUngroupAnimating, setIsUngroupAnimating] = useState(false);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const ungroupSelected = useCallback(
    (selectedRect: IRectangle | null) => {
      if (!selectedRect || !selectedRect.groupId || isUngroupAnimating) return;
      const members = getRectGroupMembers(rects, selectedRect);
      if (members.length < 2) return;

      const targets = scatterGroupMembers({
        allRects: rects,
        members,
        bounds,
        // > snapRadius, чтобы после разлёта не было мгновенного повторного прилипания
        minGap: snapRadius + 1,
      });

      // сначала снимаем группу, чтобы цвет стали single-rect сразу
      clearGroupIds(members);
      bumpGroupVersion();
      requestRender();

      const start = performance.now();
      const durationMs = 260;
      const from = new Map(members.map((r) => [r.id, { x: r.x, y: r.y }]));

      setIsUngroupAnimating(true);
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        const k = easeOutCubic(t);
        for (const r of members) {
          const s = from.get(r.id);
          const to = targets.get(r.id);
          if (!s || !to) continue;
          r.x = s.x + (to.x - s.x) * k;
          r.y = s.y + (to.y - s.y) * k;
        }
        requestRender();

        if (t < 1) {
          animRef.current = requestAnimationFrame(tick);
          return;
        }

        for (const r of members) {
          const to = targets.get(r.id);
          if (!to) continue;
          r.x = to.x;
          r.y = to.y;
        }
        animRef.current = null;
        setIsUngroupAnimating(false);
        bumpGroupVersion();
        requestRender();
      };

      animRef.current = requestAnimationFrame(tick);
    },
    [bounds, bumpGroupVersion, isUngroupAnimating, rects, requestRender, snapRadius],
  );

  return { isUngroupAnimating, ungroupSelected };
};
