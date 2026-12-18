import type { IBoundingRect } from "../types/geometry.types";
import type { IRectangle } from "./rect.types";

import { getRenderedPadding } from "./getRenderedPadding";

export const toPaddedBounds = (r: IRectangle): IBoundingRect => {
  const pad = getRenderedPadding(r.drawMode, r.strokeWidth);
  return { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 };
};

export const getRectGroupMembers = (rects: IRectangle[], rect: IRectangle): IRectangle[] => {
  if (!rect.groupId) return [rect];
  return rects.filter((r) => r.groupId === rect.groupId);
};

export const getGroupBounds = (rects: IRectangle[]): IBoundingRect | null => {
  if (rects.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const r of rects) {
    if (r.x < minX) minX = r.x;
    if (r.y < minY) minY = r.y;
    if (r.x + r.w > maxX) maxX = r.x + r.w;
    if (r.y + r.h > maxY) maxY = r.y + r.h;
  }

  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
};

const gap1d = (aMin: number, aMax: number, bMin: number, bMax: number): number => {
  if (aMax < bMin) return bMin - aMax;
  if (bMax < aMin) return aMin - bMax;
  return 0;
};

/** зазор между AABB (0 если пересекаются/касаются). */
export const rectGap = (a: IBoundingRect, b: IBoundingRect): { x: number; y: number } => ({
  x: gap1d(a.x, a.x + a.w, b.x, b.x + b.w),
  y: gap1d(a.y, a.y + a.h, b.y, b.y + b.h),
});

export const isRectContact = (a: IBoundingRect, b: IBoundingRect, snapRadius = 0): boolean => {
  const g = rectGap(a, b);
  return g.x <= snapRadius && g.y <= snapRadius;
};

const overlapsY = (a: IBoundingRect, b: IBoundingRect): boolean =>
  a.y < b.y + b.h && a.y + a.h > b.y;
const overlapsX = (a: IBoundingRect, b: IBoundingRect): boolean =>
  a.x < b.x + b.w && a.x + a.w > b.x;

const withinBounds = (m: IBoundingRect, bounds: IBoundingRect): boolean =>
  m.x >= bounds.x &&
  m.y >= bounds.y &&
  m.x + m.w <= bounds.x + bounds.w &&
  m.y + m.h <= bounds.y + bounds.h;

const overlaps = (a: IBoundingRect, b: IBoundingRect): boolean =>
  overlapsX(a, b) && overlapsY(a, b);

export interface ISnapDeltaProps {
  mover: IBoundingRect;
  obstacles: IBoundingRect[];
  bounds: IBoundingRect | undefined;
  snapRadius?: number;
}

export type TGetSnapDelta = (props: ISnapDeltaProps) => { x: number; y: number };

export const getSnapDelta: TGetSnapDelta = ({ mover, obstacles, bounds, snapRadius = 0 }) => {
  if (snapRadius <= 0) return { x: 0, y: 0 };

  let snapX = 0;
  let bestX = snapRadius + 1;
  let snapY = 0;
  let bestY = snapRadius + 1;

  let cornerX = 0;
  let cornerY = 0;
  let cornerBest = Infinity;

  for (const o of obstacles) {
    const gx = gap1d(mover.x, mover.x + mover.w, o.x, o.x + o.w);
    const gy = gap1d(mover.y, mover.y + mover.h, o.y, o.y + o.h);
    const ox = overlapsY(mover, o);
    const oy = overlapsX(mover, o);

    if (gx > 0 && gx <= snapRadius && ox && gx < bestX) {
      snapX = mover.x + mover.w <= o.x ? gx : -gx;
      bestX = gx;
    }

    if (gy > 0 && gy <= snapRadius && oy && gy < bestY) {
      snapY = mover.y + mover.h <= o.y ? gy : -gy;
      bestY = gy;
    }

    // "угол в угол snap" (один зазор 0, другой > 0, overlap по оси нет)
    if (
      gx >= 0 &&
      gy >= 0 &&
      gx <= snapRadius &&
      gy <= snapRadius &&
      (gx > 0 || gy > 0) &&
      !ox &&
      !oy
    ) {
      const d = Math.hypot(gx, gy);
      if (d < cornerBest) {
        cornerBest = d;
        cornerX = gx === 0 ? 0 : mover.x + mover.w <= o.x ? gx : -gx;
        cornerY = gy === 0 ? 0 : mover.y + mover.h <= o.y ? gy : -gy;
      }
    }
  }

  // side-snap приоритетнее; corner-snap только когда side-snap не нашёлся
  if (snapX === 0 && snapY === 0 && cornerBest !== Infinity) {
    snapX = cornerX;
    snapY = cornerY;
  }

  let outX = 0;
  let outY = 0;

  if (snapX !== 0) {
    const c = { ...mover, x: mover.x + snapX };
    const okBounds = !bounds || withinBounds(c, bounds);
    const okObs = !obstacles.some((o) => overlaps(c, o));
    if (okBounds && okObs) outX = snapX;
  }

  if (snapY !== 0) {
    const c = { ...mover, x: mover.x + outX, y: mover.y + snapY };
    const okBounds = !bounds || withinBounds(c, bounds);
    const okObs = !obstacles.some((o) => overlaps(c, o));
    if (okBounds && okObs) outY = snapY;
  }

  return { x: outX, y: outY };
};

export const getCommonFillColor = (rects: IRectangle[]): string | null => {
  if (rects.length === 0) return null;
  const first = rects[0].fillColor;
  if (typeof first !== "string") return null;
  for (let i = 1; i < rects.length; i++) {
    if (rects[i].fillColor !== first) return null;
  }
  return first;
};

export interface IMergeGroupsOnContactProps {
  allRects: IRectangle[];
  movedMembers: IRectangle[];
  snapRadius?: number;
}

/**
 * объединяет группы при контакте перемещённых членов с внешними прямоугольниками
 * мутация: выставляет groupId у rects
 */
export const mergeGroupsOnContact = ({
  allRects,
  movedMembers,
  snapRadius = 0,
}: IMergeGroupsOnContactProps): boolean => {
  const movedIds = new Set(movedMembers.map((r) => r.id));
  let changed = false;

  for (const mover of movedMembers) {
    const moverBounds = toPaddedBounds(mover);

    for (const other of allRects) {
      if (movedIds.has(other.id)) continue;
      if (!isRectContact(moverBounds, toPaddedBounds(other), snapRadius)) continue;

      const moverGroup = mover.groupId;
      const otherGroup = other.groupId;

      if (moverGroup && otherGroup) {
        if (moverGroup === otherGroup) continue;
        // сливаем source -> target
        for (const r of allRects) {
          if (r.groupId === otherGroup) r.groupId = moverGroup;
        }
        // movedMembers могут ссылаться на те же объекты, но на всякий случай:
        for (const m of movedMembers) m.groupId = moverGroup;
        changed = true;
        continue;
      }

      if (moverGroup && !otherGroup) {
        other.groupId = moverGroup;
        changed = true;
        continue;
      }

      if (!moverGroup && otherGroup) {
        for (const m of movedMembers) m.groupId = otherGroup;
        changed = true;
        continue;
      }

      // оба без группы
      const gid = `group-${crypto.randomUUID()}`;
      for (const m of movedMembers) m.groupId = gid;
      other.groupId = gid;
      changed = true;
    }
  }

  return changed;
};
