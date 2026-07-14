import { Moon, Sun } from "lucide-react";
import { useAppSelector } from "../../../app/hooks";
import { useUpdateProfileMutation } from "../../../api/profileApi";
import { Button } from "../../../components/ui/Button";
import styles from "./ThemeToggle.module.css";

export function ThemeToggle() {
  const theme = useAppSelector((state) => state.auth.user?.theme ?? "light");
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

  function toggle() {
    updateProfile({ theme: theme === "light" ? "dark" : "light" });
  }

  return (
    <div className={styles.row}>
      <span>Тема оформления</span>
      <Button variant="secondary" onClick={toggle} disabled={isLoading}>
        {theme === "light" ? <Sun size={16} /> : <Moon size={16} />}
        {theme === "light" ? "Светлая" : "Тёмная"}
      </Button>
    </div>
  );
}
