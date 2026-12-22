import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { QuickAdd } from "./QuickAdd";
import { LimitWatcher } from "./LimitWatcher";
import { SessionRefresher } from "./SessionRefresher";
import { Topbar } from "./Topbar";
import styles from "./AppLayout.module.css";

export function AppLayout() {
  return (
    <div className={styles.shell}>
      <Sidebar />
      <div className={styles.main}>
        <Topbar />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
      <QuickAdd />
      <LimitWatcher />
      <SessionRefresher />
      <MobileNav />
    </div>
  );
}
