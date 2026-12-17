import { describe, expect, it } from "vitest";

import type { IRectangle } from "./rect.types";

import {
  getCommonFillColor,
  getGroupBounds,
  getRectGroupMembers,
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
    const changed = mergeGroupsOnContact([a, b], [a], 0);
    expect(changed).toBe(true);
    expect(a.groupId).toBeTruthy();
    expect(a.groupId).toBe(b.groupId);
  });

  it("mergeGroupsOnContact не группирует при зазоре больше snapRadius", () => {
    const a = makeRect({ id: "a", x: 0, y: 0, w: 100, h: 100 });
    const b = makeRect({ id: "b", x: 120, y: 0, w: 100, h: 100 });
    const changed = mergeGroupsOnContact([a, b], [a], 0);
    expect(changed).toBe(false);
    expect(a.groupId).toBeNull();
    expect(b.groupId).toBeNull();
  });

  it("mergeGroupsOnContact объединяет существующие группы", () => {
    const a = makeRect({ id: "a", x: 0, y: 0, w: 100, h: 100, groupId: "g1" });
    const b = makeRect({ id: "b", x: 100, y: 0, w: 100, h: 100, groupId: "g2" });
    const c = makeRect({ id: "c", x: 300, y: 0, w: 100, h: 100, groupId: "g2" });
    const changed = mergeGroupsOnContact([a, b, c], [a], 0);
    expect(changed).toBe(true);
    expect(a.groupId).toBe("g1");
    expect(b.groupId).toBe("g1");
    expect(c.groupId).toBe("g1");
  });
});
