import { useEffect, useState, type FormEvent } from "react";
import type { Account } from "../../../types/models";
import { ACCOUNT_TYPES, ACCOUNT_TYPE_LABELS, type AccountType } from "../../../constants/accountTypes";
import { useCreateAccountMutation, useUpdateAccountMutation } from "../../../api/accountsApi";
import { getErrorMessage } from "../../../api/getErrorMessage";
import { Modal } from "../../../components/ui/Modal";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/ui/Toast";
import styles from "./AccountFormModal.module.css";

interface AccountFormModalProps {
  open: boolean;
  onClose: () => void;
  account?: Account | null;
}

export function AccountFormModal({ open, onClose, account }: AccountFormModalProps) {
  const isEdit = Boolean(account);
  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("CARD");
  const [initialBalance, setInitialBalance] = useState("");
  const [notes, setNotes] = useState("");

  const [createAccount, { isLoading: isCreating, error: createError }] = useCreateAccountMutation();
  const [updateAccount, { isLoading: isUpdating, error: updateError }] = useUpdateAccountMutation();
  const { showToast } = useToast();

  useEffect(() => {
    if (open) {
      setName(account?.name ?? "");
      setType(account?.type ?? "CARD");
      // A zero balance is left blank, so there is nothing to erase before typing.
      setInitialBalance(account?.balance ? String(account.balance) : "");
      setNotes(account?.notes ?? "");
    }
  }, [open, account]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      if (isEdit && account) {
        await updateAccount({
          id: account.id,
          name,
          type,
          notes: notes || null,
          balance: Number(initialBalance),
        }).unwrap();
        showToast("Счёт обновлён");
      } else {
        await createAccount({
          name,
          type,
          initialBalance: Number(initialBalance),
          notes: notes || undefined,
        }).unwrap();
        showToast("Счёт создан");
      }
      onClose();
    } catch {
      // error surfaced below the form
    }
  }

  const isLoading = isCreating || isUpdating;
  const error = createError ?? updateError;

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Изменить счёт" : "Новый счёт"}>
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
        <Input id="account-name" label="Название" value={name} onChange={(e) => setName(e.target.value)} required />
        <Select id="account-type" label="Тип" value={type} onChange={(e) => setType(e.target.value as AccountType)}>
          {ACCOUNT_TYPES.map((t) => (
            <option key={t} value={t}>
              {ACCOUNT_TYPE_LABELS[t]}
            </option>
          ))}
        </Select>
        <Input
          id="account-balance"
          type="number"
          step="0.01"
          label={isEdit ? "Баланс" : "Начальный баланс"}
          value={initialBalance}
          onChange={(e) => setInitialBalance(e.target.value)}
          // Blank means zero; an existing balance must not be wiped by accident.
          required={Boolean(account?.balance)}
        />
        <Input id="account-notes" label="Заметки" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Сохраняем..." : isEdit ? "Сохранить" : "Создать"}
        </Button>
      </form>
    </Modal>
  );
}
