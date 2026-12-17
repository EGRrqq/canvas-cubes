import { test } from "vitest";

import type { IRectangle } from "./rect.types";

import { drawRect } from "./drawRect";

test("drawRect performance", async ({ bench }) => {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 800;
  const ctx = canvas.getContext("2d")!;

  const rects: IRectangle[] = Array.from({ length: 2000 }).map((_, i) => ({
    id: String(i),
    type: "rectangle",
    x: Math.random() * 800,
    y: Math.random() * 800,
    w: Math.random() * 100,
    h: Math.random() * 100,
    fillColor: "blue",
    strokeColor: "black",
    drawMode: Math.random() > 0.5 ? "fill" : "stroke",
    strokeWidth: 2,
    strokeLineDash: [5, 10, 15],
    strokeLineDashOffset: 7,
    groupId: null,
  }));

  await bench("render 2000 rects", () => {
    ctx.clearRect(0, 0, 800, 800);
    for (const rect of rects) {
      drawRect(ctx, rect);
    }
  }).run();
});
