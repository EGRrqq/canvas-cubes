import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";

import ColorPicker from "./ColorPicker";

describe("ColorPicker", () => {
  it("рендерит 3 кнопки с цветами", async () => {
    const screen = await render(<ColorPicker activeColor={"#d8b4fe"} onChange={vi.fn()} />);
    const buttons = screen.container.querySelectorAll("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0].getAttribute("aria-label")).toBe("цвет фиолетовый");
    expect(buttons[1].getAttribute("aria-label")).toBe("цвет бирюзовый");
    expect(buttons[2].getAttribute("aria-label")).toBe("цвет оранжевый");
  });

  it("вызывает onChange с выбранным цветом", async () => {
    const onChange = vi.fn();
    const screen = await render(<ColorPicker activeColor={"#d8b4fe"} onChange={onChange} />);
    const orangeButton = screen.container.querySelector(
      'button[aria-label="цвет оранжевый"]',
    ) as HTMLButtonElement;

    orangeButton.click();

    expect(onChange).toHaveBeenCalledWith("#fdba74");
  });

  it("помечает активный цвет через aria-pressed", async () => {
    const screen = await render(<ColorPicker activeColor={"#d8b4fe"} onChange={vi.fn()} />);
    const activeButton = screen.container.querySelector('button[aria-pressed="true"]');
    expect(activeButton?.getAttribute("aria-label")).toBe("цвет фиолетовый");
  });

  it("не помечает активный цвет, если activeColor = null (смешанные цвета группы)", async () => {
    const screen = await render(<ColorPicker activeColor={null} onChange={vi.fn()} />);
    const activeButton = screen.container.querySelector('button[aria-pressed="true"]');
    expect(activeButton).toBeNull();
  });
});
