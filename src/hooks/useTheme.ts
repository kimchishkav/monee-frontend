import { useEffect } from "react";
import { useAppSelector } from "../app/hooks";

const STORAGE_KEY = "monee_theme";

export function applyStoredThemeOnBoot() {
  const stored = localStorage.getItem(STORAGE_KEY);
  document.documentElement.setAttribute("data-theme", stored === "dark" ? "dark" : "light");
}

export function useTheme() {
  const theme = useAppSelector((state) => state.auth.user?.theme ?? "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  return theme;
}
