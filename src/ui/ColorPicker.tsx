import { useState } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";

import styles from "./colorPicker.module.css";

const COLORS = Object.freeze([
  { value: "#d8b4fe", label: "фиолетовый" },
  { value: "#99f6e4", label: "бирюзовый" },
  { value: "#fdba74", label: "оранжевый" },
] as const);

interface IColorPickerProps {
  selectedRect: IRectangle | null;
  onChange: (color: string) => void;
}

export default function ColorPicker({ selectedRect, onChange }: IColorPickerProps) {
  const initialColor =
    selectedRect && typeof selectedRect.fillColor === "string" ? selectedRect.fillColor : null;
  const [active, setActive] = useState<string | null>(initialColor);

  if (!selectedRect) return null;

  return (
    <fieldset className={styles["color-picker"]}>
      <legend className={styles["title"]}>Выбери цвет</legend>
      <div className={styles["swatches"]}>
        {COLORS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={styles["swatch"]}
            style={{ backgroundColor: value }}
            aria-label={`цвет ${label}`}
            aria-pressed={active === value}
            onClick={() => {
              setActive(value);
              onChange(value);
            }}
          />
        ))}
      </div>
    </fieldset>
  );
}
