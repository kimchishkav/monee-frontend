import { Heart } from "lucide-react";
import { useAppSelector } from "../../../app/hooks";
import styles from "./DashboardGreeting.module.css";

export function DashboardGreeting() {
  const name = useAppSelector((state) => state.auth.user?.name);

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.title}>
        Здравствуйте, {name}! <Heart className={styles.heart} size={22} fill="var(--color-accent)" strokeWidth={0} />
      </h1>
      <p className={styles.subtitle}>Хорошего дня и лёгких трат!</p>
    </div>
  );
}
