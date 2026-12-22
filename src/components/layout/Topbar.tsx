import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, ChevronRight, Heart, LogOut, Settings } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { loggedOut } from "../../features/auth/authSlice";
import { baseApi } from "../../api/baseApi";
import styles from "./Topbar.module.css";

export function Topbar() {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleLogout() {
    dispatch(loggedOut());
    dispatch(baseApi.util.resetApiState());
    navigate("/login");
  }

  return (
    <header className={styles.topbar}>
      <div className={styles.logo}>
        <Heart size={20} fill="var(--color-accent)" strokeWidth={0} /> monee
      </div>
      <button className={styles.bell} type="button" aria-label="Уведомления">
        <Bell size={18} />
      </button>

      <div className={styles.menuWrapper} ref={menuRef}>
        <button className={styles.trigger} type="button" onClick={() => setMenuOpen((v) => !v)}>
          {user?.avatarBase64 ? (
            <img className={styles.avatar} src={user.avatarBase64} alt={user.name} />
          ) : (
            <div className={styles.avatarPlaceholder}>{user?.name?.[0]?.toUpperCase() ?? "?"}</div>
          )}
          <ChevronDown className={styles.chevron} size={14} />
        </button>

        {menuOpen && (
          <div className={styles.menu}>
            <div className={styles.menuHeader}>
              {user?.avatarBase64 ? (
                <img className={styles.avatarLg} src={user.avatarBase64} alt={user.name} />
              ) : (
                <div className={styles.avatarPlaceholderLg}>{user?.name?.[0]?.toUpperCase() ?? "?"}</div>
              )}
              <div>
                <div className={styles.menuName}>{user?.name}</div>
                <div className={styles.menuEmail}>{user?.email}</div>
              </div>
            </div>
            <Link to="/profile" className={styles.menuItem} onClick={() => setMenuOpen(false)}>
              <span className={styles.menuItemLabel}>
                <Settings size={16} /> Настройки профиля
              </span>
              <ChevronRight size={16} />
            </Link>
            <button className={styles.menuItem} type="button" onClick={handleLogout}>
              <span className={styles.menuItemLabel}>
                <LogOut size={16} /> Выйти
              </span>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
