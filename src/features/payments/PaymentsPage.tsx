import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  localToday,
  useDeleteRecurringMutation,
  useListRecurringQuery,
  type RecurringPayment,
} from "../../api/recurringApi";
import { useListAccountsQuery } from "../../api/accountsApi";
import { useCurrencyFormatter } from "../../hooks/useCurrencyFormatter";
import { getCategoryIcon } from "../../constants/categoryIcons";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { IconAvatar } from "../../components/ui/IconAvatar";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { useToast } from "../../components/ui/Toast";
import { PaymentFormModal } from "./components/PaymentFormModal";
import { PayDialog } from "./components/PayDialog";
import { statusLabel } from "./statusLabel";
import styles from "./PaymentsPage.module.css";

export function PaymentsPage() {
  const { data: payments, isError, refetch } = useListRecurringQuery(localToday());
  const { data: accounts = [] } = useListAccountsQuery();
  const [deletePayment] = useDeleteRecurringMutation();
  const format = useCurrencyFormatter();
  const { showToast } = useToast();

  // undefined: closed, null: creating
  const [editing, setEditing] = useState<RecurringPayment | null | undefined>(undefined);
  const [paying, setPaying] = useState<RecurringPayment | null>(null);
  const [deleting, setDeleting] = useState<RecurringPayment | null>(null);

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deletePayment(deleting.id).unwrap();
      showToast("Платёж удалён");
    } catch {
      showToast("Не удалось удалить платёж", "error");
    } finally {
      setDeleting(null);
    }
  }

  if (!payments) {
    return isError ? <ErrorState onRetry={refetch} /> : <Spinner />;
  }

  const remaining = payments
    .filter((p) => p.status === "due" || p.status === "overdue")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      <div className={styles.header}>
        <h1>Платежи</h1>
        <Button onClick={() => setEditing(null)} disabled={accounts.length === 0}>
          <Plus size={16} /> Новый платёж
        </Button>
      </div>

      {payments.length === 0 ? (
        <EmptyState
          title="Пока нет ежемесячных платежей"
          description={
            accounts.length === 0
              ? "Сначала создайте счёт в разделе «Счета»."
              : "Добавьте подписку, рассрочку или аренду, чтобы не забывать о них."
          }
        />
      ) : (
        <>
          <Card className={styles.summary}>
            <span className={styles.summaryLabel}>Осталось оплатить в этом месяце</span>
            <span className={styles.summaryValue}>{format(remaining)}</span>
          </Card>
          <Card>
            {payments.map((p) => {
              const icon = getCategoryIcon(p.category, "EXPENSE");
              return (
                <div key={p.id} className={styles.row}>
                  <div className={styles.main}>
                    <IconAvatar icon={icon.icon} bg={icon.bg} color={icon.color} />
                    <div className={styles.info}>
                      <div className={styles.title}>{p.title}</div>
                      <div className={styles.subtitle}>
                        {p.dayOfMonth} числа · {p.category}
                        {p.totalPayments !== null && ` · ${p.paidCount} из ${p.totalPayments}`}
                      </div>
                      <span className={`${styles.badge} ${styles[p.status]}`}>{statusLabel(p)}</span>
                    </div>
                  </div>
                  <div className={styles.footer}>
                    <span className={styles.amount}>{format(p.amount)}</span>
                    <div className={styles.actions}>
                      {(p.status === "due" || p.status === "overdue") && (
                        <Button onClick={() => setPaying(p)}>Оплатить</Button>
                      )}
                      <button className={styles.iconButton} title="Изменить" onClick={() => setEditing(p)}>
                        <Pencil size={16} />
                      </button>
                      <button className={styles.iconButton} title="Удалить" onClick={() => setDeleting(p)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </Card>
        </>
      )}

      {editing !== undefined && (
        <PaymentFormModal payment={editing} accounts={accounts} onClose={() => setEditing(undefined)} />
      )}
      {paying && <PayDialog payment={paying} accounts={accounts} onClose={() => setPaying(null)} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Удалить платёж?"
        description={`«${deleting?.title}» исчезнет из списка. Уже оплаченные расходы останутся в операциях.`}
        confirmLabel="Удалить"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
