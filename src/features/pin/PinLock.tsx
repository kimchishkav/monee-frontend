import { useEffect, useState, type ReactNode } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { loggedOut } from "../auth/authSlice";
import { baseApi } from "../../api/baseApi";
import { Button } from "../../components/ui/Button";
import { PinPad } from "./PinPad";
import { checkPin, hasPin, removePin } from "./pinStorage";
import styles from "./Pin.module.css";

// Short trips to another app do not ask for the code again.
const AWAY_MS = 60 * 1000;

export function PinLock({ children }: { children: ReactNode }) {
  const userId = useAppSelector((state) => state.auth.user?.id);
  const freshLogin = useAppSelector((state) => state.auth.freshLogin);
  const dispatch = useAppDispatch();
  const [locked, setLocked] = useState(() => !freshLogin && userId !== undefined && hasPin(userId));
  const [error, setError] = useState("");

  useEffect(() => {
    let hiddenAt = 0;
    function onVisibility() {
      if (document.visibilityState === "hidden") hiddenAt = Date.now();
      else if (userId !== undefined && hasPin(userId) && hiddenAt && Date.now() - hiddenAt > AWAY_MS) setLocked(true);
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [userId]);

  function signInWithPassword() {
    if (userId !== undefined) removePin(userId);
    dispatch(loggedOut());
    dispatch(baseApi.util.resetApiState());
  }

  async function handlePin(pin: string) {
    if (userId === undefined) return;
    const result = await checkPin(userId, pin);
    if (result === "ok") {
      setError("");
      setLocked(false);
    } else if (result === "blocked") {
      signInWithPassword();
    } else {
      setError("Неверный код");
    }
  }

  return (
    <>
      {/* Hidden rather than removed, so a half-filled form survives the lock. */}
      <div inert={locked} style={locked ? { visibility: "hidden" } : undefined}>
        {children}
      </div>
      {locked && (
        <div className={styles.screen}>
          <PinPad title="Введите код" error={error} onComplete={handlePin} />
          <Button variant="ghost" onClick={signInWithPassword}>
            Забыли код? Войти с паролем
          </Button>
        </div>
      )}
    </>
  );
}
