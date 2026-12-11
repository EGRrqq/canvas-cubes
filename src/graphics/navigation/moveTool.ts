import type { I2dPoint } from "../types/geometry.types";
import type { ITool } from "../types/tool.types";

type TCreateMoveTool = () => ITool;

/** функция для создания инструмента для перемещиния любого объекта на канвасе */
export const createMoveTool: TCreateMoveTool = () => {
  let isMove: boolean = false;
  let offset: I2dPoint = { x: 0, y: 0 };

  const onStart: ITool["onStart"] = (clickPoint, shapePoint) => {
    isMove = true;
    offset = { x: clickPoint.x - shapePoint.x, y: clickPoint.y - shapePoint.y };
  };
  const onMove: ITool["onMove"] = (movePoint, shapePoint) => {
    if (!isMove) return false;

    shapePoint.x = movePoint.x - offset.x;
    shapePoint.y = movePoint.y - offset.y;

    // cигнал, что нужно перерисовать кадр
    return true;
  };
  const onEnd: ITool["onEnd"] = () => {
    isMove = false;
    offset = { x: 0, y: 0 };
  };

  return {
    onStart,
    onMove,
    onEnd,
  };
};
