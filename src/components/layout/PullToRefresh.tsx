import { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { useAppDispatch } from "../../app/hooks";
import { baseApi } from "../../api/baseApi";
import { useToast } from "../ui/Toast";
import styles from "./PullToRefresh.module.css";

const TRIGGER = 70;
const MAX = 100;

// Only the installed app needs this: a browser tab has its own reload.
const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export function PullToRefresh() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const [distance, setDistance] = useState(0);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  useEffect(() => {
    if (!isInstalled()) return;
    let start: { x: number; y: number } | null = null;
    let pulled = 0;

    async function refresh() {
      if (!navigator.onLine) {
        showToast("Нет интернета", "error");
        return;
      }
      busyRef.current = true;
      setBusy(true);
      // A new version, if there is one, reloads the app by itself (see main.tsx).
      void navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {});
      dispatch(
        baseApi.util.invalidateTags([
          "Account", "Transaction", "Dashboard", "Statistics", "Profile",
          "Recurring", "Limits", "Debts", "Shopping", "Rates",
        ]),
      );
      await Promise.all([
        ...dispatch(baseApi.util.getRunningQueriesThunk()),
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
      busyRef.current = false;
      setBusy(false);
    }

    function onStart(e: TouchEvent) {
      // Pages only: forms, menus and the code screen keep their own scrolling.
      const onPage = e.target instanceof Element && e.target.closest("main") !== null;
      start =
        onPage && window.scrollY <= 0 && e.touches.length === 1 && !busyRef.current
          ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
          : null;
      pulled = 0;
    }

    function onMove(e: TouchEvent) {
      if (!start) return;
      const dy = e.touches[0].clientY - start.y;
      const dx = e.touches[0].clientX - start.x;
      pulled = dy > Math.abs(dx) && window.scrollY <= 0 ? Math.min(MAX, dy / 2) : 0;
      setDistance(pulled);
    }

    function onEnd() {
      if (start && pulled >= TRIGGER) void refresh();
      start = null;
      pulled = 0;
      setDistance(0);
    }

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [dispatch, showToast]);

  if (!busy && distance === 0) return null;

  return (
    <div
      className={styles.badge}
      style={{ transform: `translate(-50%, ${busy ? TRIGGER : distance}px)` }}
      role="status"
      aria-label="Обновление"
    >
      <RotateCw
        size={20}
        className={busy ? styles.spin : distance >= TRIGGER ? styles.ready : undefined}
        style={busy ? undefined : { rotate: `${distance * 3}deg` }}
      />
    </div>
  );
}
