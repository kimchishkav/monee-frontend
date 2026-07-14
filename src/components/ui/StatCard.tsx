import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";
import { IconAvatar } from "./IconAvatar";
import styles from "./StatCard.module.css";

interface StatCardProps {
  label: string;
  value: ReactNode;
  subtitle?: ReactNode;
  icon: LucideIcon;
  bg: string;
  color: string;
}

export function StatCard({ label, value, subtitle, icon, bg, color }: StatCardProps) {
  return (
    <Card className={styles.card}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        <IconAvatar icon={icon} bg={bg} color={color} size={36} />
      </div>
      <div className={styles.value}>{value}</div>
      {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
    </Card>
  );
}
