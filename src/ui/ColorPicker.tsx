import styles from "./colorPicker.module.css";

const COLORS = Object.freeze([
  { value: "#d8b4fe", label: "фиолетовый" },
  { value: "#99f6e4", label: "бирюзовый" },
  { value: "#fdba74", label: "оранжевый" },
] as const);

interface IColorPickerProps {
  /** Цвет выбранной фигуры/группы. null = смешанные цвета или нет выбора. */
  activeColor: string | null;
  onChange: (color: string) => void;
}

export default function ColorPicker({ activeColor, onChange }: IColorPickerProps) {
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
            aria-pressed={activeColor === value}
            onClick={() => onChange(value)}
          />
        ))}
      </div>
    </fieldset>
  );
}
