import styles from "./ungroupButton.module.css";

interface IUngroupButtonProps {
  onClick: () => void;
  disabled?: boolean;
}
const BTN_TITLE = "Разгруппировать";

export default function UngroupButton({ onClick, disabled = false }: IUngroupButtonProps) {
  return (
    <button
      type="button"
      className={`${styles["ungroup-button"]} ${styles["title"]}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={BTN_TITLE}
      title={BTN_TITLE}
    >
      {BTN_TITLE}
    </button>
  );
}
