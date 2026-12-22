import { useEffect } from "react";
import { useAppDispatch } from "../../app/hooks";
import { useRefreshSessionMutation } from "../../api/authApi";
import { tokenRefreshed } from "../../features/auth/authSlice";

const KEY = "monee_session_refreshed";
const EVERY_MS = 12 * 60 * 60 * 1000;

/** Extends the login when the app is opened, at most twice a day. */
export function SessionRefresher() {
  const dispatch = useAppDispatch();
  const [refresh] = useRefreshSessionMutation();

  useEffect(() => {
    async function extend() {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - Number(localStorage.getItem(KEY) ?? 0) < EVERY_MS) return;
      try {
        dispatch(tokenRefreshed(await refresh().unwrap()));
        localStorage.setItem(KEY, String(Date.now()));
      } catch {
        // Offline or expired: an expired session is handled by the 401 logout.
      }
    }
    void extend();
    document.addEventListener("visibilitychange", extend);
    return () => document.removeEventListener("visibilitychange", extend);
  }, [dispatch, refresh]);

  return null;
}
