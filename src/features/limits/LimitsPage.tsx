import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  useDeleteLimitMutation,
  useListLimitsQuery,
  useSaveLimitMutation,
  type CategoryLimit,
} from "../../api/limitsApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { EXPENSE_CATEGORIES } from "../../constants/categories";
import { getCategoryIcon } from "../../constants/categoryIcons";
import { useCurrencyFormatter } from "../../hooks/useCurrencyFormatter";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { IconAvatar } from "../../components/ui/IconAvatar";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Modal } from "../../components/ui/Modal";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { useToast } from "../../components/ui/Toast";
import { limitLevel } from "./limitLevel";
import styles from "./LimitsPage.module.css";

interface LimitFormProps {
  limit: CategoryLimit | null;
  taken: string[];
  onClose: () => void;
}

function LimitForm({ limit, taken, onClose }: LimitFormProps) {
  const free = EXPENSE_CATEGORIES.filter((c) => !taken.includes(c));
  const [category, setCategory] = useState<string>(limit?.category ?? free[0]);
  const [amount, setAmount] = useState(limit ? String(limit.amount) : "");
  const [save, { isLoading, error }] = useSaveLimitMutation();
  const { showToast } = useToast();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await save({ category, amount: Number(amount) }).unwrap();
      showToast("Лимит сохранён");
      onClose();
    } catch {
      // error shown in the form
    }
  }

  return (
    <Modal open onClose={onClose} title={limit ? `Лимит: ${limit.category}` : "Новый лимит"}>
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
        {!limit && (
          <Select id="limit-category" label="Категория" value={category} onChange={(e) => setCategory(e.target.value)}>
            {free.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        )}
        <Input
          id="limit-amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          label="Сумма в месяц"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Сохраняем..." : "Сохранить"}
        </Button>
      </form>
    </Modal>
  );
}

export function LimitsPage() {
  const { data: limits, isError, refetch } = useListLimitsQuery();
  const [deleteLimit] = useDeleteLimitMutation();
  const format = useCurrencyFormatter();
  const { showToast } = useToast();

  // undefined: closed, null: creating
  const [editing, setEditing] = useState<CategoryLimit | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<CategoryLimit | null>(null);

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteLimit(deleting.id).unwrap();
      showToast("Лимит удалён");
    } catch {
      showToast("Не удалось удалить лимит", "error");
    } finally {
      setDeleting(null);
    }
  }

  if (!limits) {
    return isError ? <ErrorState onRetry={refetch} /> : <Spinner />;
  }

  return (
    <div>
      <div className={styles.header}>
        <h1>Лимиты</h1>
        <Button onClick={() => setEditing(null)} disabled={limits.length >= EXPENSE_CATEGORIES.length}>
          <Plus size={16} /> Новый лимит
        </Button>
      </div>

      {limits.length === 0 ? (
        <EmptyState
          title="Лимитов пока нет"
          description="Задайте, сколько можно тратить на категорию в месяц, и приложение предупредит о превышении."
        />
      ) : (
        <Card>
          {limits.map((limit) => {
            const level = limitLevel(limit);
            const icon = getCategoryIcon(limit.category, "EXPENSE");
            return (
              <div key={limit.id} className={styles.item}>
                <div className={styles.top}>
                  <IconAvatar icon={icon.icon} bg={icon.bg} color={icon.color} />
                  <div className={styles.info}>
                    <div className={styles.title}>{limit.category}</div>
                    <div className={styles.numbers}>
                      {format(limit.spent)} из {format(limit.amount)}
                    </div>
                  </div>
                  <button className={styles.iconButton} title="Изменить" onClick={() => setEditing(limit)}>
                    <Pencil size={16} />
                  </button>
                  <button className={styles.iconButton} title="Удалить" onClick={() => setDeleting(limit)}>
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className={styles.track}>
                  <div
                    className={`${styles.fill} ${styles[level]}`}
                    style={{ width: `${Math.min(100, (limit.spent / limit.amount) * 100)}%` }}
                  />
                </div>
                <div className={level === "over" ? styles.overText : styles.restText}>
                  {level === "over"
                    ? `Превышено на ${format(limit.spent - limit.amount)}`
                    : `Осталось ${format(limit.amount - limit.spent)}`}
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {editing !== undefined && (
        <LimitForm limit={editing} taken={limits.map((l) => l.category)} onClose={() => setEditing(undefined)} />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Удалить лимит?"
        description={`Лимит на категорию «${deleting?.category}» будет удалён. Операции останутся.`}
        confirmLabel="Удалить"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
