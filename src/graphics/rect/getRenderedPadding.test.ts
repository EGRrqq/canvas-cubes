import { describe, it, expect } from "vitest";

import { getRenderedPadding } from "./getRenderedPadding";

describe("getRenderedPadding", () => {
  it("возвращает 0 если нет обводки", () => {
    expect(getRenderedPadding("fill", 10)).toBe(0);
  });

  it("возвращает половину толщины обводки", () => {
    expect(getRenderedPadding("stroke", 4)).toBe(2);
    expect(getRenderedPadding("fillAndStroke", 2)).toBe(1);
  });
});
