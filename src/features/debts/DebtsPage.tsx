import { useState } from "react";
import { HandCoins, Pencil, Plus, Trash2 } from "lucide-react";
import { useDeleteDebtMutation, useListDebtsQuery, type Debt } from "../../api/debtsApi";
import { localToday } from "../../api/recurringApi";
import { useCurrencyFormatter } from "../../hooks/useCurrencyFormatter";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { IconAvatar } from "../../components/ui/IconAvatar";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { useToast } from "../../components/ui/Toast";
import { DebtForm, RepayForm } from "./DebtForms";
import styles from "../payments/PaymentsPage.module.css";

const isOpen = (debt: Debt) => debt.repaid < debt.amount;
const shortDate = (date: string) => date.split("-").reverse().join(".");

export function DebtsPage() {
  const { data: debts, isError, refetch } = useListDebtsQuery();
  const [deleteDebt] = useDeleteDebtMutation();
  const format = useCurrencyFormatter();
  const { showToast } = useToast();

  // undefined: closed, null: creating
  const [editing, setEditing] = useState<Debt | null | undefined>(undefined);
  const [repaying, setRepaying] = useState<Debt | null>(null);
  const [deleting, setDeleting] = useState<Debt | null>(null);

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteDebt(deleting.id).unwrap();
      showToast("Долг удалён");
    } catch {
      showToast("Не удалось удалить долг", "error");
    } finally {
      setDeleting(null);
    }
  }

  if (!debts) {
    return isError ? <ErrorState onRetry={refetch} /> : <Spinner />;
  }

  const left = (direction: Debt["direction"]) =>
    debts.filter((d) => d.direction === direction).reduce((sum, d) => sum + d.amount - d.repaid, 0);
  // Open debts first.
  const sorted = [...debts].sort((a, b) => Number(isOpen(b)) - Number(isOpen(a)));

  return (
    <div>
      <div className={styles.header}>
        <h1>Долги</h1>
        <Button onClick={() => setEditing(null)}>
          <Plus size={16} /> Новый долг
        </Button>
      </div>

      {debts.length === 0 ? (
        <EmptyState title="Долгов нет" description="Записывайте, кому вы дали в долг и у кого взяли." />
      ) : (
        <>
          <Card className={styles.summary}>
            <span className={styles.summaryLabel}>Должны мне</span>
            <span className={styles.summaryValue}>{format(left("OWED_TO_ME"))}</span>
          </Card>
          <Card className={styles.summary}>
            <span className={styles.summaryLabel}>Мои долги</span>
            <span className={styles.summaryValue}>{format(left("I_OWE"))}</span>
          </Card>
          <Card>
            {sorted.map((debt) => {
              const mine = debt.direction === "I_OWE";
              const late = isOpen(debt) && debt.dueDate !== null && debt.dueDate < localToday();
              return (
                <div key={debt.id} className={styles.row}>
                  <div className={styles.main}>
                    <IconAvatar
                      icon={HandCoins}
                      bg={mine ? "var(--color-accent-light)" : "var(--color-mint-light)"}
                      color={mine ? "var(--color-accent)" : "var(--color-mint)"}
                    />
                    <div className={styles.info}>
                      <div className={styles.title}>{debt.person}</div>
                      <div className={styles.subtitle}>
                        {mine ? "Мой долг" : "Должны мне"}
                        {debt.repaid > 0 && ` · вернули ${format(debt.repaid)}`}
                        {debt.note && ` · ${debt.note}`}
                      </div>
                      {!isOpen(debt) ? (
                        <span className={`${styles.badge} ${styles.paid}`}>Закрыт</span>
                      ) : (
                        debt.dueDate && (
                          <span className={`${styles.badge} ${late ? styles.overdue : styles.due}`}>
                            {late ? "Просрочен с" : "До"} {shortDate(debt.dueDate)}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                  <div className={styles.footer}>
                    <span className={styles.amount}>{format(debt.amount - debt.repaid)}</span>
                    <div className={styles.actions}>
                      {isOpen(debt) && (
                        <Button onClick={() => setRepaying(debt)}>{mine ? "Вернуть" : "Вернули"}</Button>
                      )}
                      <button className={styles.iconButton} title="Изменить" onClick={() => setEditing(debt)}>
                        <Pencil size={16} />
                      </button>
                      <button className={styles.iconButton} title="Удалить" onClick={() => setDeleting(debt)}>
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

      {editing !== undefined && <DebtForm debt={editing} onClose={() => setEditing(undefined)} />}
      {repaying && <RepayForm debt={repaying} onClose={() => setRepaying(null)} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Удалить долг?"
        description={`Запись «${deleting?.person}» исчезнет из списка. Операции и балансы счетов не изменятся.`}
        confirmLabel="Удалить"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
