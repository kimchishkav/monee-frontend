import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import { useListLimitsQuery } from "../../api/limitsApi";
import { useListDebtsQuery } from "../../api/debtsApi";
import { localToday, useListRecurringQuery } from "../../api/recurringApi";
import { useCurrencyFormatter } from "../../hooks/useCurrencyFormatter";
import { limitLevel } from "../../features/limits/limitLevel";
import { statusLabel } from "../../features/payments/statusLabel";
import styles from "./NotificationsBell.module.css";

const SOON_MS = 3 * 24 * 60 * 60 * 1000;

export function NotificationsBell() {
  const today = localToday();
  const { data: limits = [] } = useListLimitsQuery();
  const { data: payments = [] } = useListRecurringQuery(today);
  const { data: debts = [] } = useListDebtsQuery();
  const format = useCurrencyFormatter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function closeOnOutsideClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const items = [
    ...limits
      .filter((l) => limitLevel(l) !== "ok")
      .map((l) => ({
        key: `limit-${l.id}`,
        to: "/limits",
        urgent: l.spent > l.amount,
        title: l.spent > l.amount ? `Лимит «${l.category}» превышен` : `Лимит «${l.category}» почти израсходован`,
        text: `${format(l.spent)} из ${format(l.amount)}`,
      })),
    ...payments
      .filter(
        (p) => p.status === "overdue" || (p.status === "due" && Date.parse(p.dueDate) - Date.parse(today) <= SOON_MS),
      )
      .map((p) => ({
        key: `payment-${p.id}`,
        to: "/payments",
        urgent: p.status === "overdue",
        title: p.title,
        text: `${statusLabel(p)} · ${format(p.amount)}`,
      })),
    ...debts
      .filter((d) => d.repaid < d.amount && d.dueDate && Date.parse(d.dueDate) - Date.parse(today) <= SOON_MS)
      .map((d) => ({
        key: `debt-${d.id}`,
        to: "/debts",
        urgent: d.dueDate! < today,
        title: d.direction === "I_OWE" ? `Вернуть долг: ${d.person}` : `Должны вернуть: ${d.person}`,
        text: `${d.dueDate!.split("-").reverse().join(".")} · ${format(d.amount - d.repaid)}`,
      })),
  ];

  return (
    <div className={styles.wrapper} ref={ref}>
      <button
        className={styles.bell}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Уведомления: ${items.length}`}
        aria-expanded={open}
      >
        <Bell size={18} />
        {items.length > 0 && <span className={styles.count}>{items.length}</span>}
      </button>
      {open && (
        <div className={styles.panel}>
          {items.length === 0 ? (
            <p className={styles.empty}>Всё в порядке, уведомлений нет.</p>
          ) : (
            items.map((item) => (
              <Link key={item.key} to={item.to} className={styles.item} onClick={() => setOpen(false)}>
                <span className={item.urgent ? styles.urgent : styles.title}>{item.title}</span>
                <span className={styles.text}>{item.text}</span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
