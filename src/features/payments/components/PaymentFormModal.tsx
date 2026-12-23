import { useState, type FormEvent } from "react";
import type { Account } from "../../../types/models";
import {
  localToday,
  useCreateRecurringMutation,
  useUpdateRecurringMutation,
  type RecurringPayment,
} from "../../../api/recurringApi";
import { getErrorMessage } from "../../../api/getErrorMessage";
import { EXPENSE_CATEGORIES } from "../../../constants/categories";
import { Modal } from "../../../components/ui/Modal";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/ui/Toast";
import { preferredAccountId } from "../../accounts/defaultAccount";
import styles from "../../accounts/components/AccountFormModal.module.css";

interface PaymentFormModalProps {
  payment: RecurringPayment | null;
  accounts: Account[];
  onClose: () => void;
}

/** Mounted only while open, so the state starts fresh every time. */
export function PaymentFormModal({ payment, accounts, onClose }: PaymentFormModalProps) {
  const [title, setTitle] = useState(payment?.title ?? "");
  const [amount, setAmount] = useState(payment ? String(payment.amount) : "");
  const [category, setCategory] = useState(payment?.category ?? "Подписки");
  const [accountId, setAccountId] = useState(payment?.accountId ?? preferredAccountId(accounts));
  const [day, setDay] = useState(String(payment?.dayOfMonth ?? new Date().getDate()));
  const [installment, setInstallment] = useState(payment ? payment.totalPayments !== null : false);
  const [total, setTotal] = useState(String(payment?.totalPayments ?? 12));
  const [paidBefore, setPaidBefore] = useState(String(payment?.paidBefore ?? 0));
  const [start, setStart] = useState<"now" | "next" | null>(null);

  const [create, createState] = useCreateRecurringMutation();
  const [update, updateState] = useUpdateRecurringMutation();
  const { showToast } = useToast();
  const error = createState.error ?? updateState.error;
  const isLoading = createState.isLoading || updateState.isLoading;

  // If this month's day has already passed, assume it was paid and start next month.
  const startChoice = start ?? (Number(day) < Number(localToday().slice(8)) ? "next" : "now");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!accountId) return;
    const fields = {
      title,
      amount: Number(amount),
      category,
      accountId,
      dayOfMonth: Number(day),
      totalPayments: installment ? Number(total) : null,
      paidBefore: installment ? Number(paidBefore) : 0,
    };
    try {
      if (payment) await update({ id: payment.id, ...fields }).unwrap();
      else await create({ ...fields, startNextMonth: startChoice === "next" }).unwrap();
      showToast(payment ? "Платёж обновлён" : "Платёж добавлен");
      onClose();
    } catch {
      // error shown in the form
    }
  }

  return (
    <Modal open onClose={onClose} title={payment ? "Изменить платёж" : "Новый платёж"}>
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
        <Input id="pay-title" label="Название" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <Input
          id="pay-amount"
          type="number"
          step="0.01"
          min="0.01"
          label="Сумма в месяц"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <Input
          id="pay-day"
          type="number"
          min="1"
          max="31"
          label="День месяца"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          required
        />
        <Select id="pay-category" label="Категория" value={category} onChange={(e) => setCategory(e.target.value)}>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        <Select id="pay-account" label="Счёт" value={accountId} onChange={(e) => setAccountId(Number(e.target.value))}>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </Select>
        <Select
          id="pay-kind"
          label="Как долго платить"
          value={installment ? "installment" : "always"}
          onChange={(e) => setInstallment(e.target.value === "installment")}
        >
          <option value="always">Каждый месяц, без срока</option>
          <option value="installment">Рассрочка на несколько месяцев</option>
        </Select>
        {installment && (
          <>
            <Input
              id="pay-total"
              type="number"
              min="1"
              max="600"
              label="Всего месяцев"
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              required
            />
            <Input
              id="pay-before"
              type="number"
              min="0"
              max={total}
              label="Уже оплачено месяцев"
              value={paidBefore}
              onChange={(e) => setPaidBefore(e.target.value)}
              required
            />
          </>
        )}
        {!payment && (
          <Select
            id="pay-start"
            label="Первый платёж"
            value={startChoice}
            onChange={(e) => setStart(e.target.value as "now" | "next")}
          >
            <option value="now">В этом месяце</option>
            <option value="next">Со следующего месяца</option>
          </Select>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Сохраняем..." : "Сохранить"}
        </Button>
      </form>
    </Modal>
  );
}
