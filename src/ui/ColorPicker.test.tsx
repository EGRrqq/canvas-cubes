import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-react";

import type { IRectangle } from "@/graphics/rect/rect.types";

import ColorPicker from "./ColorPicker";

const rect: IRectangle = {
  id: "1",
  type: "rectangle",
  x: 0,
  y: 0,
  w: 100,
  h: 100,
  fillColor: "#d8b4fe",
  strokeColor: "black",
  drawMode: "fill",
  strokeWidth: 1,
  strokeLineDash: [],
  strokeLineDashOffset: 0,
};

describe("ColorPicker", () => {
  it("не рендерит ничего без выделенного кубика", async () => {
    const screen = await render(<ColorPicker selectedRect={null} onChange={vi.fn()} />);
    expect(screen.container.querySelector("button")).toBeNull();
  });

  it("рендерит 3 кнопки с цветами", async () => {
    const screen = await render(<ColorPicker selectedRect={rect} onChange={vi.fn()} />);
    const buttons = screen.container.querySelectorAll("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0].getAttribute("aria-label")).toBe("цвет фиолетовый");
    expect(buttons[1].getAttribute("aria-label")).toBe("цвет бирюзовый");
    expect(buttons[2].getAttribute("aria-label")).toBe("цвет оранжевый");
  });

  it("вызывает onChange с выбранным цветом", async () => {
    const onChange = vi.fn();
    const screen = await render(<ColorPicker selectedRect={rect} onChange={onChange} />);
    const orangeButton = screen.container.querySelector(
      'button[aria-label="цвет оранжевый"]',
    ) as HTMLButtonElement;

    orangeButton.click();

    expect(onChange).toHaveBeenCalledWith("#fdba74");
  });

  it("помечает активный цвет через aria-pressed", async () => {
    const screen = await render(<ColorPicker selectedRect={rect} onChange={vi.fn()} />);
    const activeButton = screen.container.querySelector('button[aria-pressed="true"]');
    expect(activeButton?.getAttribute("aria-label")).toBe("цвет фиолетовый");
  });
});
