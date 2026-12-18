import { describe, expect, it } from "vitest";

import type { IRectangle } from "./rect.types";

import { toPaddedBounds } from "./groupRects";
import { clearGroupIds, scatterGroupMembers } from "./ungroupRects";

const makeRect = (overrides: Partial<IRectangle> = {}): IRectangle => ({
  id: "r1",
  type: "rectangle",
  x: 0,
  y: 0,
  w: 100,
  h: 100,
  drawMode: "fill",
  fillColor: "black",
  strokeColor: "black",
  strokeWidth: 1,
  strokeLineDash: [],
  strokeLineDashOffset: 0,
  groupId: null,
  ...overrides,
});

const gap1d = (aMin: number, aMax: number, bMin: number, bMax: number): number => {
  if (aMax < bMin) return bMin - aMax;
  if (bMax < aMin) return aMin - bMax;
  return 0;
};
const rectGap = (a: ReturnType<typeof toPaddedBounds>, b: ReturnType<typeof toPaddedBounds>) => ({
  x: gap1d(a.x, a.x + a.w, b.x, b.x + b.w),
  y: gap1d(a.y, a.y + a.h, b.y, b.y + b.h),
});

describe("ungroupRects", () => {
  it("clearGroupIds clears groupId for members", () => {
    const a = makeRect({ id: "a", groupId: "g1" });
    const b = makeRect({ id: "b", groupId: "g1" });
    clearGroupIds([a, b]);
    expect(a.groupId).toBeNull();
    expect(b.groupId).toBeNull();
  });

  it("scatterGroupMembers returns in-bounds non-overlapping positions", () => {
    const a = makeRect({ id: "a", x: 100, y: 100, w: 100, h: 100, groupId: "g1" });
    const b = makeRect({ id: "b", x: 110, y: 110, w: 100, h: 100, groupId: "g1" });
    const other = makeRect({ id: "o", x: 500, y: 500, w: 100, h: 100, groupId: null });
    const bounds = { x: 0, y: 0, w: 800, h: 800 };

    let seed = 1;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const targets = scatterGroupMembers({
      allRects: [a, b, other],
      members: [a, b],
      bounds,
      minGap: 11, // > snapRadius(10)
      random,
    });

    expect(targets.size).toBe(2);
    const pa = targets.get("a")!;
    const pb = targets.get("b")!;
    a.x = pa.x;
    a.y = pa.y;
    b.x = pb.x;
    b.y = pb.y;

    for (const r of [a, b]) {
      const p = toPaddedBounds(r);
      expect(p.x).toBeGreaterThanOrEqual(bounds.x - 0.001);
      expect(p.y).toBeGreaterThanOrEqual(bounds.y - 0.001);
      expect(p.x + p.w).toBeLessThanOrEqual(bounds.x + bounds.w + 0.001);
      expect(p.y + p.h).toBeLessThanOrEqual(bounds.y + bounds.h + 0.001);
    }

    const ga = rectGap(toPaddedBounds(a), toPaddedBounds(b));
    expect(ga.x > 11 || ga.y > 11).toBe(true);

    const goa = rectGap(toPaddedBounds(a), toPaddedBounds(other));
    const gob = rectGap(toPaddedBounds(b), toPaddedBounds(other));
    expect(goa.x > 11 || goa.y > 11).toBe(true);
    expect(gob.x > 11 || gob.y > 11).toBe(true);
  });

  it("scatterGroupMembers works on a dense scene (fallback path)", () => {
    const members = [
      makeRect({ id: "a", x: 0, y: 0, w: 100, h: 100, groupId: "g1" }),
      makeRect({ id: "b", x: 0, y: 0, w: 100, h: 100, groupId: "g1" }),
    ];
    const blockers: IRectangle[] = [];
    for (let y = 0; y < 800; y += 110) {
      for (let x = 0; x < 800; x += 110) {
        if (x === 0 && y === 0) continue;
        blockers.push(makeRect({ id: `b-${x}-${y}`, x, y, w: 100, h: 100 }));
      }
    }
    const all = [...members, ...blockers];
    let seed = 42;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const targets = scatterGroupMembers({
      allRects: all,
      members,
      bounds: { x: 0, y: 0, w: 800, h: 800 },
      minGap: 2,
      random,
    });

    expect(targets.size).toBe(2);
    for (const m of members) {
      const t = targets.get(m.id)!;
      expect(Number.isFinite(t.x)).toBe(true);
      expect(Number.isFinite(t.y)).toBe(true);
      expect(t.x).toBeGreaterThanOrEqual(0);
      expect(t.y).toBeGreaterThanOrEqual(0);
    }
  });
});
