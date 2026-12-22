import { Link } from "react-router-dom";
import { localToday, useListRecurringQuery } from "../../../api/recurringApi";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";
import { Card } from "../../../components/ui/Card";
import { statusLabel } from "../../payments/statusLabel";
import styles from "./UpcomingPayments.module.css";

export function UpcomingPayments() {
  const { data: payments } = useListRecurringQuery(localToday());
  const format = useCurrencyFormatter();

  if (!payments?.length) return null;

  const unpaid = payments.filter((p) => p.status === "due" || p.status === "overdue");
  const total = unpaid.reduce((sum, p) => sum + p.amount, 0);

  return (
    <Card>
      <div className={styles.header}>
        <h3>Предстоящие платежи</h3>
        <Link to="/payments">Все платежи</Link>
      </div>
      {unpaid.length === 0 ? (
        <p className={styles.done}>В этом месяце всё оплачено.</p>
      ) : (
        <>
          {unpaid.map((p) => (
            <div key={p.id} className={styles.row}>
              <span className={styles.title}>{p.title}</span>
              <span className={p.status === "overdue" ? styles.overdue : styles.date}>{statusLabel(p)}</span>
              <span className={styles.amount}>{format(p.amount)}</span>
            </div>
          ))}
          <div className={styles.total}>Осталось оплатить: {format(total)}</div>
        </>
      )}
    </Card>
  );
}
