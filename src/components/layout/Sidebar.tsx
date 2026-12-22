import { NavLink, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  CalendarClock,
  CreditCard,
  Heart,
  LayoutDashboard,
  ListChecks,
  LogOut,
  PieChart,
  User,
  type LucideIcon,
} from "lucide-react";
import { useAppDispatch } from "../../app/hooks";
import { loggedOut } from "../../features/auth/authSlice";
import { baseApi } from "../../api/baseApi";
import styles from "./Sidebar.module.css";

const links: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/dashboard", label: "Главная", icon: LayoutDashboard },
  { to: "/accounts", label: "Счета", icon: CreditCard },
  { to: "/transactions", label: "Операции", icon: ListChecks },
  { to: "/payments", label: "Платежи", icon: CalendarClock },
  { to: "/statistics", label: "Статистика", icon: PieChart },
  { to: "/converter", label: "Конвертер", icon: ArrowLeftRight },
  { to: "/profile", label: "Профиль", icon: User },
];

export function Sidebar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  function handleLogout() {
    dispatch(loggedOut());
    dispatch(baseApi.util.resetApiState());
    navigate("/login");
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <Heart className={styles.logoIcon} size={20} fill="var(--color-accent)" strokeWidth={0} /> monee
      </div>
      <nav className={styles.nav}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => [styles.link, isActive ? styles.active : ""].join(" ")}
          >
            <link.icon size={18} />
            {link.label}
          </NavLink>
        ))}
      </nav>
      <button className={styles.logout} onClick={handleLogout}>
        <LogOut size={18} /> Выйти
      </button>
    </aside>
  );
}
