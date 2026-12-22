import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Ellipsis } from "lucide-react";
import { navLinks } from "./navLinks";
import styles from "./MobileNav.module.css";

// The first four sections sit in the bar, the rest open from "Ещё".
const barLinks = navLinks.slice(0, 4);
const moreLinks = navLinks.slice(4);

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const moreActive = moreLinks.some((link) => link.to === pathname);

  return (
    <div className={styles.root}>
      {open && (
        <>
          <div className={styles.backdrop} onClick={() => setOpen(false)} />
          <div className={styles.sheet}>
            {moreLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) => [styles.sheetLink, isActive ? styles.sheetActive : ""].join(" ")}
              >
                <link.icon size={20} />
                {link.label}
              </NavLink>
            ))}
          </div>
        </>
      )}
      <nav className={styles.bar}>
        {barLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => setOpen(false)}
            className={({ isActive }) => [styles.tab, isActive && !open ? styles.active : ""].join(" ")}
          >
            <link.icon size={22} />
            {link.label}
          </NavLink>
        ))}
        <button
          type="button"
          className={[styles.tab, open || moreActive ? styles.active : ""].join(" ")}
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
        >
          <Ellipsis size={22} />
          Ещё
        </button>
      </nav>
    </div>
  );
}
