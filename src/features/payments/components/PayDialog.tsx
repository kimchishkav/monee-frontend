import { useState, type FormEvent } from "react";
import type { Account } from "../../../types/models";
import { usePayRecurringMutation, type RecurringPayment } from "../../../api/recurringApi";
import { getErrorMessage } from "../../../api/getErrorMessage";
import { Modal } from "../../../components/ui/Modal";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/ui/Toast";
import { preferredAccountId } from "../../accounts/defaultAccount";
import styles from "../../accounts/components/AccountFormModal.module.css";

interface PayDialogProps {
  payment: RecurringPayment;
  accounts: Account[];
  onClose: () => void;
}

export function PayDialog({ payment, accounts, onClose }: PayDialogProps) {
  const active = accounts.filter((a) => !a.isFrozen);
  const [amount, setAmount] = useState(String(payment.amount));
  const [accountId, setAccountId] = useState(
    active.find((a) => a.id === payment.accountId)?.id ?? preferredAccountId(active),
  );
  const [pay, { isLoading, error }] = usePayRecurringMutation();
  const { showToast } = useToast();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!accountId) return;
    try {
      await pay({ id: payment.id, amount: Number(amount), accountId }).unwrap();
      showToast("Оплачено, расход добавлен");
      onClose();
    } catch {
      // error shown in the form
    }
  }

  return (
    <Modal open onClose={onClose} title={`Оплатить: ${payment.title}`}>
      {active.length === 0 ? (
        <p>Нет активных счетов. Разморозьте счёт или создайте новый.</p>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit}>
          {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
          <Input
            id="paying-amount"
            type="number"
            step="0.01"
            min="0.01"
            label="Сумма"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <Select
            id="paying-account"
            label="Списать со счёта"
            value={accountId}
            onChange={(e) => setAccountId(Number(e.target.value))}
          >
            {active.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Списываем..." : "Оплатить"}
          </Button>
        </form>
      )}
    </Modal>
  );
}
