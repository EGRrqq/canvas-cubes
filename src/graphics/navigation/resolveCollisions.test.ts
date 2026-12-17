import { describe, expect, it } from "vitest";

import type { IBoundingRect } from "../types/geometry.types";

import { resolveCollisions } from "./resolveCollisions";

const box = (x: number, y: number, w = 100, h = 100): IBoundingRect => ({ x, y, w, h });
const bounds: IBoundingRect = { x: 0, y: 0, w: 800, h: 800 };

describe("resolveCollisions", () => {
  it("без препятствий и bounds возвращает delta как есть", () => {
    const r = resolveCollisions({
      mover: box(0, 0),
      obstacles: [],
      bounds: undefined,
      x: 30,
      y: 40,
    });
    expect(r).toEqual({ x: 30, y: 40 });
  });

  it("зажимает x у правой границы bounds", () => {
    const r = resolveCollisions({ mover: box(700, 0), obstacles: [], bounds, x: 50, y: 0 });
    expect(r.x).toBe(0);
  });

  it("зажимает x у левой границы bounds", () => {
    const r = resolveCollisions({ mover: box(0, 0), obstacles: [], bounds, x: -50, y: 0 });
    expect(r.x).toBe(0);
  });

  it("не реагирует на obstacle без Y-перекрытия", () => {
    const r = resolveCollisions({
      mover: box(0, 0),
      obstacles: [box(105, 400)],
      bounds,
      x: 50,
      y: 0,
    });
    expect(r.x).toBe(50);
  });

  it("останавливает перед obstacle при движении вправо (левый край obstacle)", () => {
    const r = resolveCollisions({
      mover: box(0, 0),
      obstacles: [box(105, 0)],
      bounds,
      x: 50,
      y: 0,
    });
    expect(r.x).toBe(5);
  });

  it("останавливает перед obstacle при движении влево (правый край obstacle)", () => {
    const r = resolveCollisions({
      mover: box(200, 0),
      obstacles: [box(95, 0)],
      bounds,
      x: -50,
      y: 0,
    });
    expect(r.x).toBe(-5);
  });

  it("не двигается, если уже вплотную к obstacle", () => {
    const r = resolveCollisions({
      mover: box(0, 0),
      obstacles: [box(100, 0)],
      bounds,
      x: 50,
      y: 0,
    });
    expect(r.x).toBe(0);
  });

  it("не блокирует X, если obstacle вплотную по X, но есть вертикальный зазор (нет коллизии)", () => {
    // mover [0..100] по Y, obstacle [200..300] по Y — не пересекаются, значит X свободен
    const r = resolveCollisions({
      mover: box(0, 0),
      obstacles: [box(100, 200)],
      bounds,
      x: 50,
      y: 100,
    });
    expect(r.x).toBe(50);
    expect(r.y).toBe(100);
  });

  it("скользит вдоль obstacle: X заблокирован, Y свободен при перекрытии по Y", () => {
    // obstacle справа и перекрывается по Y => X блокируется, Y можно двигать
    const r = resolveCollisions({
      mover: box(0, 0),
      obstacles: [box(100, 0)],
      bounds,
      x: 50,
      y: 80,
    });
    expect(r.x).toBe(0);
    expect(r.y).toBe(80);
  });

  it("зажимает dy после X-фазы при движении вниз в obstacle", () => {
    // по X overlap есть только после сдвига? нет: mover x=0..100, obstacle x=0..100 => X overlap есть.
    // obstacle ниже: y=105, mover bottom=100 => движемся вниз на 50, упор на 5
    const r = resolveCollisions({
      mover: box(0, 0),
      obstacles: [box(0, 105)],
      bounds,
      x: 0,
      y: 50,
    });
    expect(r.y).toBe(5);
  });

  it("берёт минимальное ограничение из нескольких obstacles", () => {
    const r = resolveCollisions({
      mover: box(0, 0),
      obstacles: [box(200, 0), box(120, 0)],
      bounds,
      x: 300,
      y: 0,
    });
    expect(r.x).toBe(20);
  });

  it("блокирует по всем 4 сторонам obstacle (left/top/right/bottom edge)", () => {
    const obs = box(200, 200);
    // слева -> вправо (упор в левый край obstacle)
    expect(
      resolveCollisions({ mover: box(0, 200), obstacles: [obs], bounds: undefined, x: 250, y: 0 })
        .x,
    ).toBe(100);
    // справа -> влево (упор в правый край obstacle)
    expect(
      resolveCollisions({
        mover: box(400, 200),
        obstacles: [obs],
        bounds: undefined,
        x: -250,
        y: 0,
      }).x,
    ).toBe(-100);
    // сверху -> вниз (упор в верхний край obstacle)
    expect(
      resolveCollisions({ mover: box(200, 0), obstacles: [obs], bounds: undefined, x: 0, y: 250 })
        .y,
    ).toBe(100);
    // снизу -> вверх (упор в нижний край obstacle)
    expect(
      resolveCollisions({
        mover: box(200, 400),
        obstacles: [obs],
        bounds: undefined,
        x: 0,
        y: -250,
      }).y,
    ).toBe(-100);
  });
});
