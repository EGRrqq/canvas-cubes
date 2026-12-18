## canvas-cubes

<p align="center">
  <a align="center" target="_blank" href="https://egrrqq.github.io/canvas-cubes"><b>Лайв версия</b></a>
</p>

Небольшое canvas-приложение на React: прямоугольники на канвасе можно двигать, группировать при контакте, менять цвет и разгруппировывать обратно

## Стек

- React + TypeScript + Vite
- Canvas 2D (без сторонних canvas-библиотек)
- Vitest (browser mode, Playwright/Chromium) для тестов
- oxlint + oxfmt
- React Compiler подключён в Vite-конфиге

## По проекту

- Логика отделена от UI. В [src/graphics/](src/graphics/) лежат чистые функции и типы: отрисовка прямоугольников, hit-test, геометрия групп, коллизии, snap, инструмент перемещения. В [src/ui/](src/ui/) - React-компоненты и хуки, которые связывают canvas и состояние интерфейса. В [src/data/](src/data/) - начальные данные фигур
- [useCanvasRenderer](src/ui/useCanvasRenderer.ts) отвечает за инициализацию 2D-контекста, DPR-масштабирование, отрисовку сцены и анимацию пунктирного выделения (<a align="center" target="_blank" href="https://egrrqq.github.io/canvas-cubes">marching ants</a>)
- [useMoveRect](src/ui/useMoveRect.ts) обрабатывает pointer-события на canvas: выбор фигуры, drag, hover-курсор. Для drag используется <a align="center" target="_blank" href="https://egrrqq.github.io/canvas-cubes">Pointer Lock API</a> с fallback на обычные координаты, если lock недоступен
- Группировка и перемещение построены вокруг мутабельных данных [rectsData](src/data/shapes.ts): при изменениях, которые должны сразу отразиться в UI, компонент форсирует ререндер

## По поведению

- Перемещение сделано через [moveTool](src/graphics/navigation/moveTool.ts) (смещение считается от точки захвата). При перемещении группы двигается общий bounds группы, а не каждый прямоугольник отдельно
- Коллизии считаются в [resolveCollisions](src/graphics/navigation/resolveCollisions.ts) по осям X/Y. Препятствиями выступают другие прямоугольники и границы canvas. Сквозь фигуры пройти нельзя, но при упоре остаётся скольжение вдоль препятствия.
- Для размеров в коллизиях/snap учитывается визуальный padding от обводки ([getRenderedPadding](src/graphics/rect/getRenderedPadding.ts)), поэтому фигуры с `stroke` не наезжают друг на друга видимой рамкой
- Группировка ([mergeGroupsOnContact](src/graphics/rect/groupRects.ts)) срабатывает при контакте или в пределах `snapRadius` (сейчас `10px`). У группы общий `groupId`; после объединения цвет и перемещение применяются ко всей группе
- [getSnapDelta](src/graphics/rect/groupRects.ts) дотягивает фигуру/группу до контакта с границей или соседним прямоугольником, если зазор попадает в радиус магнита. Отдельно обработан случай corner-snap
- [ColorPicker](src/ui/ColorPicker.tsx) показывает активный цвет только когда у выбранной фигуры или всей группы один общий цвет. Кнопка «Разгруппировать» появляется для выбранной группы и разносит её элементы в случайные непересекающиеся позиции внутри canvas с короткой анимацией ([useUngroupRects](src/ui/useUngroupRects.ts) / [scatterGroupMembers](src/graphics/rect/ungroupRects.ts))
