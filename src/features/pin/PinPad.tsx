import { useEffect, useState } from "react";
import { Delete } from "lucide-react";
import styles from "./Pin.module.css";

interface PinPadProps {
  title: string;
  error?: string;
  onComplete: (pin: string) => void;
}

export function PinPad({ title, error, onComplete }: PinPadProps) {
  const [digits, setDigits] = useState("");

  function press(digit: string) {
    const next = (digits + digit).slice(0, 4);
    if (next.length < 4) {
      setDigits(next);
      return;
    }
    setDigits("");
    onComplete(next);
  }

  const erase = () => setDigits((value) => value.slice(0, -1));

  // Physical keyboard on a computer.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (/^\d$/.test(e.key)) press(e.key);
      if (e.key === "Backspace") erase();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className={styles.pad}>
      <p className={styles.title}>{title}</p>
      <div className={styles.dots} aria-label={`Введено цифр: ${digits.length}`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i < digits.length ? styles.filled : styles.dot} />
        ))}
      </div>
      <p className={styles.error} role="alert">
        {error}
      </p>
      <div className={styles.keys}>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" className={styles.key} onClick={() => press(d)}>
            {d}
          </button>
        ))}
        <span />
        <button type="button" className={styles.key} onClick={() => press("0")}>
          0
        </button>
        <button type="button" className={styles.key} onClick={erase} aria-label="Стереть">
          <Delete size={20} />
        </button>
      </div>
    </div>
  );
}
