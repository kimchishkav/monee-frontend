import { useState, type FormEvent } from "react";
import type { Transaction, TransactionType } from "../../../types/models";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../../constants/categories";
import { useListAccountsQuery } from "../../../api/accountsApi";
import { useCreateTransactionMutation, useUpdateTransactionMutation } from "../../../api/transactionsApi";
import { localToday } from "../../../api/recurringApi";
import { getErrorMessage } from "../../../api/getErrorMessage";
import { Modal } from "../../../components/ui/Modal";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/ui/Toast";
import { preferredAccountId } from "../../accounts/defaultAccount";
import styles from "./TransactionFormModal.module.css";

interface TransactionFormModalProps {
  /** Pass a transaction to edit it, leave empty to create one. */
  transaction?: Transaction | null;
  onClose: () => void;
}

const TYPE_LABELS: Record<TransactionType, string> = {
  INCOME: "Доход",
  EXPENSE: "Расход",
  TRANSFER: "Перевод",
};

const categoriesFor = (type: TransactionType): readonly string[] =>
  type === "INCOME" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

function toLocalDate(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Mounted only while open, so the state starts fresh every time. */
export function TransactionFormModal({ transaction, onClose }: TransactionFormModalProps) {
  const { data: accounts = [] } = useListAccountsQuery();
  // Frozen accounts are offered only if the edited transaction already uses them.
  const options = accounts.filter(
    (a) => !a.isFrozen || a.id === transaction?.accountId || a.id === transaction?.toAccountId,
  );
  const initialDate = transaction ? toLocalDate(transaction.date) : localToday();

  const [type, setType] = useState<TransactionType>(transaction?.type ?? "EXPENSE");
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : "");
  const [pickedAccountId, setAccountId] = useState(transaction?.accountId);
  const [toAccountId, setToAccountId] = useState(transaction?.toAccountId ?? undefined);
  const [category, setCategory] = useState<string>(transaction?.category ?? EXPENSE_CATEGORIES[0]);
  const [note, setNote] = useState(transaction?.note ?? "");
  const [date, setDate] = useState(initialDate);
  const accountId = pickedAccountId ?? preferredAccountId(options);

  const [createTransaction, createState] = useCreateTransactionMutation();
  const [updateTransaction, updateState] = useUpdateTransactionMutation();
  const { showToast } = useToast();
  const error = createState.error ?? updateState.error;
  const isLoading = createState.isLoading || updateState.isLoading;

  function changeType(next: TransactionType) {
    setType(next);
    if (next !== "TRANSFER" && !categoriesFor(next).includes(category)) setCategory(categoriesFor(next)[0]);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!accountId) return;
    const fields = {
      type,
      amount: Number(amount),
      accountId,
      toAccountId: type === "TRANSFER" ? toAccountId : undefined,
      category: type === "TRANSFER" ? undefined : category,
      note: note || undefined,
      // An untouched date is not sent, so the original time of day is kept.
      date: date && date !== initialDate ? new Date(`${date}T12:00:00`).toISOString() : undefined,
    };
    try {
      if (transaction) await updateTransaction({ id: transaction.id, ...fields }).unwrap();
      else await createTransaction(fields).unwrap();
      showToast(transaction ? "Операция изменена" : "Операция добавлена");
      onClose();
    } catch {
      // error surfaced below
    }
  }

  return (
    <Modal open onClose={onClose} title={transaction ? "Изменить операцию" : "Новая операция"}>
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
        {options.length === 0 && <div className={styles.error}>Сначала создайте счёт в разделе «Счета».</div>}

        <Select id="tx-type" label="Тип" value={type} onChange={(e) => changeType(e.target.value as TransactionType)}>
          {(["EXPENSE", "INCOME", "TRANSFER"] as TransactionType[]).map((t) => (
            <option key={t} value={t}>
              {TYPE_LABELS[t]}
            </option>
          ))}
        </Select>

        <Input
          id="tx-amount"
          type="number"
          inputMode="decimal"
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
          {options.map((a) => (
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
            {options
              .filter((a) => a.id !== accountId)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
          </Select>
        )}

        {type !== "TRANSFER" && (
          <Select id="tx-category" label="Категория" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categoriesFor(type).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        )}

        <Input id="tx-date" type="date" label="Дата" value={date} onChange={(e) => setDate(e.target.value)} />
        <Input id="tx-note" label="Заметка" value={note} onChange={(e) => setNote(e.target.value)} />

        <Button type="submit" disabled={isLoading || !accountId}>
          {isLoading ? "Сохраняем..." : transaction ? "Сохранить" : "Добавить"}
        </Button>
      </form>
    </Modal>
  );
}
