import type { ReactNode } from "react";
import styles from "./AuthLayout.module.css";

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className={styles.wrapper}>
      <div className={[styles.blob, styles.blobPurple].join(" ")} aria-hidden="true" />
      <div className={[styles.blob, styles.blobPink].join(" ")} aria-hidden="true" />
      <div className={styles.card}>
        <div className={styles.logo}>Monee</div>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
