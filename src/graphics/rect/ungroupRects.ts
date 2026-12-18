import type { IBoundingRect } from "../types/geometry.types";
import type { IRectangle } from "./rect.types";

import { getRenderedPadding } from "./getRenderedPadding";
import { toPaddedBounds } from "./groupRects";

export interface IRectPosition {
  x: number;
  y: number;
}

export interface IScatterGroupMembersProps {
  allRects: IRectangle[];
  members: IRectangle[];
  bounds: IBoundingRect;
  /** минимальный зазор между padded-bounds должен быть > snapRadius, иначе после ungroup возможен мгновенный re-group */
  minGap?: number;
  random?: () => number;
}

const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

const gap1d = (aMin: number, aMax: number, bMin: number, bMax: number): number => {
  if (aMax < bMin) return bMin - aMax;
  if (bMax < aMin) return aMin - bMax;
  return 0;
};

const rectGap = (a: IBoundingRect, b: IBoundingRect): { x: number; y: number } => ({
  x: gap1d(a.x, a.x + a.w, b.x, b.x + b.w),
  y: gap1d(a.y, a.y + a.h, b.y, b.y + b.h),
});

const tooClose = (a: IBoundingRect, b: IBoundingRect, minGap: number): boolean => {
  const g = rectGap(a, b);
  return g.x <= minGap && g.y <= minGap;
};

const withinBounds = (m: IBoundingRect, bounds: IBoundingRect): boolean =>
  m.x >= bounds.x - 0.001 &&
  m.y >= bounds.y - 0.001 &&
  m.x + m.w <= bounds.x + bounds.w + 0.001 &&
  m.y + m.h <= bounds.y + bounds.h + 0.001;

export const clearGroupIds = (members: IRectangle[]): void => {
  for (const r of members) r.groupId = null;
};

/** Подбирает случайные непересекающиеся позиции для членов группы внутри bounds */
export const scatterGroupMembers = ({
  allRects,
  members,
  bounds,
  minGap = 0,
  random = Math.random,
}: IScatterGroupMembersProps): Map<string, IRectPosition> => {
  const memberIds = new Set(members.map((r) => r.id));
  const occupied: IBoundingRect[] = [];
  for (const r of allRects) {
    if (!memberIds.has(r.id)) occupied.push(toPaddedBounds(r));
  }

  const targets = new Map<string, IRectPosition>();
  const placed: IBoundingRect[] = [];

  // разброс от центра группы
  const cx = members.reduce((s, r) => s + r.x + r.w / 2, 0) / Math.max(1, members.length);
  const cy = members.reduce((s, r) => s + r.y + r.h / 2, 0) / Math.max(1, members.length);

  for (const r of members) {
    const pad = getRenderedPadding(r.drawMode, r.strokeWidth);
    const minX = bounds.x + pad;
    const minY = bounds.y + pad;
    const maxX = bounds.x + bounds.w - r.w - pad;
    const maxY = bounds.y + bounds.h - r.h - pad;
    const safeMinX = Math.min(minX, maxX);
    const safeMinY = Math.min(minY, maxY);
    const safeMaxX = Math.max(minX, maxX);
    const safeMaxY = Math.max(minY, maxY);

    const toCandidate = (px: number, py: number) => {
      const x = clamp(px, safeMinX, safeMaxX);
      const y = clamp(py, safeMinY, safeMaxY);
      return {
        pos: { x, y },
        padded: { x: x - pad, y: y - pad, w: r.w + pad * 2, h: r.h + pad * 2 },
      };
    };

    const isFree = (padded: IBoundingRect): boolean => {
      if (!withinBounds(padded, bounds)) return false;
      for (const o of occupied) if (tooClose(padded, o, minGap)) return false;
      for (const p of placed) if (tooClose(padded, p, minGap)) return false;
      return true;
    };

    let found: IRectPosition | null = null;

    // Случайные попытки с наружи от центра группы
    const dx = r.x + r.w / 2 - cx;
    const dy = r.y + r.h / 2 - cy;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const maxAttempts = 300;
    for (let i = 0; i < maxAttempts; i++) {
      const t = i / maxAttempts;
      const spread = 80 + t * 260;
      const jitterX = (random() - 0.5) * 180;
      const jitterY = (random() - 0.5) * 180;
      const cand = toCandidate(r.x + ux * spread + jitterX, r.y + uy * spread + jitterY);
      if (isFree(cand.padded)) {
        found = cand.pos;
        placed.push(cand.padded);
        break;
      }
    }

    // случайные попытки по всему канвасу
    if (!found) {
      for (let i = 0; i < 300; i++) {
        const cand = toCandidate(
          safeMinX + random() * Math.max(0, safeMaxX - safeMinX),
          safeMinY + random() * Math.max(0, safeMaxY - safeMinY),
        );
        if (isFree(cand.padded)) {
          found = cand.pos;
          placed.push(cand.padded);
          break;
        }
      }
    }

    // fallback скан
    if (!found) {
      const step = 16;
      outer: for (let y = safeMinY; y <= safeMaxY; y += step) {
        for (let x = safeMinX; x <= safeMaxX; x += step) {
          const cand = toCandidate(x, y);
          if (isFree(cand.padded)) {
            found = cand.pos;
            placed.push(cand.padded);
            break outer;
          }
        }
      }
      if (!found) {
        for (let x = safeMinX; x <= safeMaxX; x += step) {
          const cand = toCandidate(x, safeMaxY);
          if (isFree(cand.padded)) {
            found = cand.pos;
            placed.push(cand.padded);
            break;
          }
        }
      }
    }

    // крайний fallback оставить на месте (clamped)
    if (!found) {
      const cand = toCandidate(r.x, r.y);
      found = cand.pos;
      placed.push(cand.padded);
    }

    targets.set(r.id, found);
  }

  return targets;
};
