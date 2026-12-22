import { useState, type FormEvent } from "react";
import {
  useCreateDebtMutation,
  useRepayDebtMutation,
  useUpdateDebtMutation,
  type Debt,
  type DebtDirection,
} from "../../api/debtsApi";
import { useListAccountsQuery } from "../../api/accountsApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { Modal } from "../../components/ui/Modal";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/Toast";
import styles from "../accounts/components/AccountFormModal.module.css";

/** Which account the money moves through; "" keeps balances untouched. */
function AccountPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { data: accounts = [] } = useListAccountsQuery();

  return (
    <Select id="debt-account" label="Счёт" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Не менять баланс</option>
      {accounts
        .filter((a) => !a.isFrozen)
        .map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
    </Select>
  );
}

export function DebtForm({ debt, onClose }: { debt: Debt | null; onClose: () => void }) {
  const [direction, setDirection] = useState<DebtDirection>("OWED_TO_ME");
  const [person, setPerson] = useState(debt?.person ?? "");
  const [amount, setAmount] = useState(debt ? String(debt.amount) : "");
  const [dueDate, setDueDate] = useState(debt?.dueDate ?? "");
  const [note, setNote] = useState(debt?.note ?? "");
  const [accountId, setAccountId] = useState("");
  const [create, createState] = useCreateDebtMutation();
  const [update, updateState] = useUpdateDebtMutation();
  const { showToast } = useToast();
  const error = createState.error ?? updateState.error;
  const isLoading = createState.isLoading || updateState.isLoading;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const fields = { person, amount: Number(amount), dueDate: dueDate || null, note: note || null };
    try {
      if (debt) await update({ id: debt.id, ...fields }).unwrap();
      else await create({ ...fields, direction, accountId: accountId ? Number(accountId) : null }).unwrap();
      showToast(debt ? "Долг изменён" : "Долг добавлен");
      onClose();
    } catch {
      // error shown in the form
    }
  }

  return (
    <Modal open onClose={onClose} title={debt ? "Изменить долг" : "Новый долг"}>
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
        {!debt && (
          <Select
            id="debt-direction"
            label="Что произошло"
            value={direction}
            onChange={(e) => setDirection(e.target.value as DebtDirection)}
          >
            <option value="OWED_TO_ME">Я даю в долг</option>
            <option value="I_OWE">Я беру в долг</option>
          </Select>
        )}
        <Input
          id="debt-person"
          label={direction === "I_OWE" || debt?.direction === "I_OWE" ? "У кого" : "Кому"}
          value={person}
          onChange={(e) => setPerson(e.target.value)}
          required
        />
        <Input
          id="debt-amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          label="Сумма"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        {!debt && <AccountPicker value={accountId} onChange={setAccountId} />}
        <Input
          id="debt-due"
          type="date"
          label="Вернуть до (необязательно)"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <Input id="debt-note" label="Заметка" value={note} onChange={(e) => setNote(e.target.value)} />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Сохраняем..." : "Сохранить"}
        </Button>
      </form>
    </Modal>
  );
}

export function RepayForm({ debt, onClose }: { debt: Debt; onClose: () => void }) {
  const [amount, setAmount] = useState(String(Math.round((debt.amount - debt.repaid) * 100) / 100));
  const [accountId, setAccountId] = useState("");
  const [repay, { isLoading, error }] = useRepayDebtMutation();
  const { showToast } = useToast();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await repay({ id: debt.id, amount: Number(amount), accountId: accountId ? Number(accountId) : null }).unwrap();
      showToast("Возврат записан");
      onClose();
    } catch {
      // error shown in the form
    }
  }

  return (
    <Modal open onClose={onClose} title={`Возврат: ${debt.person}`}>
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
        <Input
          id="repay-amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          label="Сумма (можно часть)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <AccountPicker value={accountId} onChange={setAccountId} />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Сохраняем..." : "Записать возврат"}
        </Button>
      </form>
    </Modal>
  );
}
