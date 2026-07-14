import { useEffect, useState, type FormEvent } from "react";
import type { TransactionType } from "../../../types/models";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../../constants/categories";
import { useListAccountsQuery } from "../../../api/accountsApi";
import { useCreateTransactionMutation } from "../../../api/transactionsApi";
import { getErrorMessage } from "../../../api/getErrorMessage";
import { Modal } from "../../../components/ui/Modal";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/ui/Toast";
import styles from "./TransactionFormModal.module.css";

interface TransactionFormModalProps {
  open: boolean;
  onClose: () => void;
}

const TYPE_LABELS: Record<TransactionType, string> = {
  INCOME: "Доход",
  EXPENSE: "Расход",
  TRANSFER: "Перевод",
};

export function TransactionFormModal({ open, onClose }: TransactionFormModalProps) {
  const { data: accounts } = useListAccountsQuery();
  const activeAccounts = (accounts ?? []).filter((a) => !a.isFrozen);

  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState<number | null>(null);
  const [toAccountId, setToAccountId] = useState<number | null>(null);
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [createTransaction, { isLoading, error }] = useCreateTransactionMutation();
  const { showToast } = useToast();

  useEffect(() => {
    if (open) {
      setType("EXPENSE");
      setAmount("");
      setAccountId(activeAccounts[0]?.id ?? null);
      setToAccountId(null);
      setCategory(EXPENSE_CATEGORIES[0]);
      setNote("");
      setDate(new Date().toISOString().slice(0, 10));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (type === "EXPENSE") setCategory(EXPENSE_CATEGORIES[0]);
    else if (type === "INCOME") setCategory(INCOME_CATEGORIES[0]);
    else setCategory("");
  }, [type]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!accountId) return;
    try {
      await createTransaction({
        type,
        amount: Number(amount),
        accountId,
        toAccountId: type === "TRANSFER" ? (toAccountId ?? undefined) : undefined,
        category: type === "TRANSFER" ? undefined : category,
        note: note || undefined,
        date: date ? new Date(date).toISOString() : undefined,
      }).unwrap();
      showToast("Операция добавлена");
      onClose();
    } catch {
      // error surfaced below
    }
  }

  const transferTargets = activeAccounts.filter((a) => a.id !== accountId);

  return (
    <Modal open={open} onClose={onClose} title="Новая операция">
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{getErrorMessage(error)}</div>}

        <Select id="tx-type" label="Тип" value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
          {(["EXPENSE", "INCOME", "TRANSFER"] as TransactionType[]).map((t) => (
            <option key={t} value={t}>
              {TYPE_LABELS[t]}
            </option>
          ))}
        </Select>

        <Input
          id="tx-amount"
          type="number"
          step="0.01"
          min="0.01"
          label="Сумма"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />

        <Select
          id="tx-account"
          label={type === "TRANSFER" ? "Со счёта" : "Счёт"}
          value={accountId ?? ""}
          onChange={(e) => setAccountId(Number(e.target.value))}
        >
          {activeAccounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </Select>

        {type === "TRANSFER" && (
          <Select
            id="tx-to-account"
            label="На счёт"
            value={toAccountId ?? ""}
            onChange={(e) => setToAccountId(Number(e.target.value))}
            required
          >
            <option value="" disabled>
              Выберите счёт
            </option>
            {transferTargets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        )}

        {type !== "TRANSFER" && (
          <Select id="tx-category" label="Категория" value={category} onChange={(e) => setCategory(e.target.value)}>
            {(type === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        )}

        <Input id="tx-date" type="date" label="Дата" value={date} onChange={(e) => setDate(e.target.value)} />
        <Input id="tx-note" label="Заметка" value={note} onChange={(e) => setNote(e.target.value)} />

        <Button type="submit" disabled={isLoading || !accountId}>
          {isLoading ? "Сохраняем..." : "Добавить"}
        </Button>
      </form>
    </Modal>
  );
}
