import { render } from "vitest-browser-react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Canvas from "./Canvas";
import { get2dCtx } from "@/engine/ctx";
import { dprScale } from "@/engine/scale";
import { CANVAS_SIZE } from "./canvas-contants";

// мокаем наши модули, чтобы изолировать компонент
vi.mock("@/engine/ctx", () => ({ get2dCtx: vi.fn() }));
vi.mock("@/engine/scale", () => ({ dprScale: vi.fn() }));
vi.mock("@/engine/rect", () => ({ drawRect: vi.fn() }));

describe("Canvas", () => {
  let mockCtx: { fillRect: ReturnType<typeof vi.fn>; fillStyle: string };

  beforeEach(() => {
    vi.clearAllMocks();
    mockCtx = { fillRect: vi.fn(), fillStyle: "" };
    vi.mocked(get2dCtx).mockReturnValue(mockCtx as never);
  });

  it("рендерит canvas", async () => {
    const screen = await render(<Canvas />);

    const canvas = screen.container.querySelector("canvas");
    expect(canvas).not.toBeNull();
  });

  it("инициализирует контекст и DPR при монтировании", async () => {
    const screen = await render(<Canvas />);
    const canvas = screen.container.querySelector("canvas");

    expect(get2dCtx).toHaveBeenCalledWith(canvas);
    expect(dprScale).toHaveBeenCalledWith(mockCtx, CANVAS_SIZE);
  });
});
