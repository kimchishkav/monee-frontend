import type { LucideIcon } from "lucide-react";
import styles from "./IconAvatar.module.css";

interface IconAvatarProps {
  icon: LucideIcon;
  bg: string;
  color: string;
  size?: number;
}

export function IconAvatar({ icon: Icon, bg, color, size = 40 }: IconAvatarProps) {
  return (
    <div className={styles.avatar} style={{ background: bg, color, width: size, height: size }}>
      <Icon size={size * 0.5} strokeWidth={2} />
    </div>
  );
}
