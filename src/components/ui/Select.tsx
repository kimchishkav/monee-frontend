import type { ReactNode, SelectHTMLAttributes } from "react";
import styles from "./Input.module.css";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: ReactNode;
  children: ReactNode;
}

export function Select({ label, id, children, className, ...rest }: SelectProps) {
  return (
    <div className={styles.field}>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      <select id={id} className={[styles.input, className].filter(Boolean).join(" ")} {...rest}>
        {children}
      </select>
    </div>
  );
}
