import { useState, type FormEvent } from "react";
import { useBuyShoppingMutation, useUpdateShoppingMutation, type ShoppingItem } from "../../api/shoppingApi";
import { useListAccountsQuery } from "../../api/accountsApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { EXPENSE_CATEGORIES } from "../../constants/categories";
import { Modal } from "../../components/ui/Modal";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/Toast";
import { preferredAccountId } from "../accounts/defaultAccount";
import { ItemFields } from "./ShoppingFields";
import { toRequest, type ItemValues } from "./itemValues";
import styles from "../accounts/components/AccountFormModal.module.css";

interface ItemFormProps {
  item: ShoppingItem;
  onClose: () => void;
}

export function BuyForm({ item, onClose }: ItemFormProps) {
  const { data: accounts = [] } = useListAccountsQuery();
  const active = accounts.filter((a) => !a.isFrozen);
  const [amount, setAmount] = useState(String(item.amount));
  const [picked, setAccountId] = useState<number>();
  const [category, setCategory] = useState("Прочее");
  const [buy, { isLoading, error }] = useBuyShoppingMutation();
  const { showToast } = useToast();
  const accountId = picked ?? preferredAccountId(active);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!accountId) return;
    try {
      await buy({ id: item.id, amount: Number(amount), accountId, category }).unwrap();
      showToast("Куплено, сумма списана");
      onClose();
    } catch {
      // error shown in the form
    }
  }

  return (
    <Modal open onClose={onClose} title={`Куплено: ${item.title}`}>
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
        {active.length === 0 && <div className={styles.error}>Нет активных счетов. Создайте или разморозьте счёт.</div>}
        <Input
          id="buy-amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          label="Сколько потрачено"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <Select
          id="buy-account"
          label="Списать со счёта"
          value={accountId ?? ""}
          onChange={(e) => setAccountId(Number(e.target.value))}
        >
          {active.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </Select>
        <Select id="buy-category" label="Категория" value={category} onChange={(e) => setCategory(e.target.value)}>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        <Button type="submit" disabled={isLoading || !accountId}>
          {isLoading ? "Списываем..." : "Списать"}
        </Button>
      </form>
    </Modal>
  );
}

export function EditItemForm({ item, stores, onClose }: ItemFormProps & { stores: string[] }) {
  const [values, setValues] = useState<ItemValues>({
    title: item.title,
    store: item.store ?? "",
    quantity: String(item.quantity),
    amount: String(item.amount),
    unitPrice: item.amount / item.quantity,
  });
  const [update, { isLoading, error }] = useUpdateShoppingMutation();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await update({ id: item.id, ...toRequest(values) }).unwrap();
      onClose();
    } catch {
      // error shown in the form
    }
  }

  return (
    <Modal open onClose={onClose} title="Изменить покупку">
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
        {item.boughtAt && <p>Расход и баланс счёта пересчитаются.</p>}
        <ItemFields idPrefix="item" values={values} onChange={setValues} stores={stores} />
        <Button type="submit" disabled={isLoading}>
          Сохранить
        </Button>
      </form>
    </Modal>
  );
}
