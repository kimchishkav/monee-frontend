import { NavLink, useNavigate } from "react-router-dom";
import { Heart, LogOut } from "lucide-react";
import { useAppDispatch } from "../../app/hooks";
import { loggedOut } from "../../features/auth/authSlice";
import { baseApi } from "../../api/baseApi";
import { navLinks } from "./navLinks";
import styles from "./Sidebar.module.css";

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
        {navLinks.map((link) => (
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
