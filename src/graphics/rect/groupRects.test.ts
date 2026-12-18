import { describe, expect, it } from "vitest";

import type { IRectangle } from "./rect.types";

import {
  getCommonFillColor,
  getGroupBounds,
  getRectGroupMembers,
  getSnapDelta,
  isRectContact,
  mergeGroupsOnContact,
  rectGap,
  toPaddedBounds,
} from "./groupRects";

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

describe("groupRects", () => {
  it("toPaddedBounds учитывает stroke padding", () => {
    const r = makeRect({ drawMode: "fillAndStroke", strokeWidth: 4, x: 10, y: 20, w: 100, h: 50 });
    expect(toPaddedBounds(r)).toEqual({ x: 8, y: 18, w: 104, h: 54 });
  });

  it("getRectGroupMembers возвращает всех членов группы", () => {
    const a = makeRect({ id: "a", groupId: "g1" });
    const b = makeRect({ id: "b", groupId: "g1" });
    const c = makeRect({ id: "c", groupId: null });
    expect(getRectGroupMembers([a, b, c], a).map((r) => r.id)).toEqual(["a", "b"]);
    expect(getRectGroupMembers([a, b, c], c).map((r) => r.id)).toEqual(["c"]);
  });

  it("getGroupBounds считает union bounds", () => {
    const a = makeRect({ x: 10, y: 20, w: 100, h: 50 });
    const b = makeRect({ id: "b", x: 200, y: 5, w: 30, h: 300 });
    expect(getGroupBounds([a, b])).toEqual({ x: 10, y: 5, w: 220, h: 300 });
  });

  it("rectGap/isRectContact определяют касание", () => {
    const a = { x: 0, y: 0, w: 100, h: 100 };
    const b = { x: 100, y: 0, w: 100, h: 100 };
    const c = { x: 110, y: 0, w: 100, h: 100 };
    expect(rectGap(a, b)).toEqual({ x: 0, y: 0 });
    expect(isRectContact(a, b, 0)).toBe(true);
    expect(isRectContact(a, c, 0)).toBe(false);
    expect(isRectContact(a, c, 10)).toBe(true);
  });

  it("getCommonFillColor возвращает null при смешанных цветах", () => {
    expect(
      getCommonFillColor([
        makeRect({ fillColor: "#111" }),
        makeRect({ id: "b", fillColor: "#111" }),
      ]),
    ).toBe("#111");
    expect(
      getCommonFillColor([
        makeRect({ fillColor: "#111" }),
        makeRect({ id: "b", fillColor: "#222" }),
      ]),
    ).toBe(null);
  });

  it("mergeGroupsOnContact создаёт группу при контакте двух одиночных", () => {
    const a = makeRect({ id: "a", x: 0, y: 0, w: 100, h: 100 });
    const b = makeRect({ id: "b", x: 100, y: 0, w: 100, h: 100 });
    const changed = mergeGroupsOnContact({ allRects: [a, b], movedMembers: [a], snapRadius: 0 });
    expect(changed).toBe(true);
    expect(a.groupId).toBeTruthy();
    expect(a.groupId).toBe(b.groupId);
  });

  it("mergeGroupsOnContact не группирует при зазоре больше snapRadius", () => {
    const a = makeRect({ id: "a", x: 0, y: 0, w: 100, h: 100 });
    const b = makeRect({ id: "b", x: 120, y: 0, w: 100, h: 100 });
    const changed = mergeGroupsOnContact({ allRects: [a, b], movedMembers: [a], snapRadius: 0 });
    expect(changed).toBe(false);
    expect(a.groupId).toBeNull();
    expect(b.groupId).toBeNull();
  });

  it("mergeGroupsOnContact объединяет существующие группы", () => {
    const a = makeRect({ id: "a", x: 0, y: 0, w: 100, h: 100, groupId: "g1" });
    const b = makeRect({ id: "b", x: 100, y: 0, w: 100, h: 100, groupId: "g2" });
    const c = makeRect({ id: "c", x: 300, y: 0, w: 100, h: 100, groupId: "g2" });
    const changed = mergeGroupsOnContact({
      allRects: [a, b, c],
      movedMembers: [a],
      snapRadius: 0,
    });
    expect(changed).toBe(true);
    expect(a.groupId).toBe("g1");
    expect(b.groupId).toBe("g1");
    expect(c.groupId).toBe("g1");
  });

  it("getSnapDelta returns zero when snapRadius <= 0", () => {
    expect(
      getSnapDelta({
        mover: { x: 95, y: 0, w: 100, h: 100 },
        obstacles: [{ x: 200, y: 0, w: 100, h: 100 }],
        bounds: { x: 0, y: 0, w: 800, h: 800 },
        snapRadius: 0,
      }),
    ).toEqual({ x: 0, y: 0 });
  });

  it("getSnapDelta snaps on X to nearest obstacle within radius", () => {
    // mover right edge = 195, obstacle left = 200 => gap 5, snapRadius 10
    expect(
      getSnapDelta({
        mover: { x: 95, y: 0, w: 100, h: 100 },
        obstacles: [{ x: 200, y: 0, w: 100, h: 100 }],
        bounds: { x: 0, y: 0, w: 800, h: 800 },
        snapRadius: 10,
      }),
    ).toEqual({ x: 5, y: 0 });
  });

  it("getSnapDelta does not snap when gap is larger than radius", () => {
    expect(
      getSnapDelta({
        mover: { x: 80, y: 0, w: 100, h: 100 },
        obstacles: [{ x: 200, y: 0, w: 100, h: 100 }],
        bounds: { x: 0, y: 0, w: 800, h: 800 },
        snapRadius: 10,
      }),
    ).toEqual({ x: 0, y: 0 });
  });

  it("getSnapDelta does not snap without axis overlap", () => {
    expect(
      getSnapDelta({
        mover: { x: 95, y: 500, w: 100, h: 100 },
        obstacles: [{ x: 200, y: 0, w: 100, h: 100 }],
        bounds: { x: 0, y: 0, w: 800, h: 800 },
        snapRadius: 10,
      }),
    ).toEqual({ x: 0, y: 0 });
  });

  it("getSnapDelta skips snap when snapped position is invalid (out of bounds)", () => {
    // snap would move left by 5 but bounds start at 0 and mover.x is 5 => moving to 0 is ok,
    // so use a case where snap would push outside: move toward right bound obstacle but bounds block.
    expect(
      getSnapDelta({
        mover: { x: 695, y: 0, w: 100, h: 100 },
        obstacles: [],
        bounds: { x: 0, y: 0, w: 800, h: 800 },
        snapRadius: 10,
      }),
    ).toEqual({ x: 0, y: 0 });
  });

  it("getSnapDelta snaps on corner proximity when both gaps are within radius", () => {
    // gapX=5, gapY=5, no axis overlap => corner snap should close both gaps
    expect(
      getSnapDelta({
        mover: { x: 95, y: 95, w: 100, h: 100 },
        obstacles: [{ x: 200, y: 200, w: 100, h: 100 }],
        bounds: { x: 0, y: 0, w: 800, h: 800 },
        snapRadius: 10,
      }),
    ).toEqual({ x: 5, y: 5 });
  });

  it("getSnapDelta snaps when approaching exactly corner-to-corner (one axis aligned)", () => {
    // gapX=5, gapY=0 but no Y-overlap (touching only at corner line) => close X gap
    expect(
      getSnapDelta({
        mover: { x: 95, y: 100, w: 100, h: 100 },
        obstacles: [{ x: 200, y: 200, w: 100, h: 100 }],
        bounds: { x: 0, y: 0, w: 800, h: 800 },
        snapRadius: 10,
      }),
    ).toEqual({ x: 5, y: 0 });
  });
});
