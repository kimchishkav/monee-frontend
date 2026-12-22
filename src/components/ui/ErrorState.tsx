import { CloudOff, RotateCw } from "lucide-react";
import { Button } from "./Button";
import styles from "./ErrorState.module.css";

interface ErrorStateProps {
  onRetry: () => void;
}

export function ErrorState({ onRetry }: ErrorStateProps) {
  return (
    <div className={styles.wrapper} role="alert">
      <CloudOff size={32} />
      <p className={styles.title}>Не удалось загрузить данные</p>
      <p className={styles.description}>Сервер не отвечает. Проверьте интернет и попробуйте ещё раз.</p>
      <Button onClick={onRetry}>
        <RotateCw size={16} /> Повторить
      </Button>
    </div>
  );
}
