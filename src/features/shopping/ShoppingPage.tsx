import { useState, type FormEvent } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import {
  useAddShoppingMutation,
  useDeleteShoppingMutation,
  useListShoppingQuery,
  type ShoppingItem,
} from "../../api/shoppingApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { useCurrencyFormatter } from "../../hooks/useCurrencyFormatter";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { useToast } from "../../components/ui/Toast";
import { Modal } from "../../components/ui/Modal";
import { BuyForm, EditItemForm } from "./ShoppingForms";
import styles from "./ShoppingPage.module.css";

export function ShoppingPage() {
  const { data: items, isError, refetch } = useListShoppingQuery();
  const [addItem, { isLoading: adding, error: addError }] = useAddShoppingMutation();
  const [deleteItem] = useDeleteShoppingMutation();
  const format = useCurrencyFormatter();
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [buying, setBuying] = useState<ShoppingItem | null>(null);
  const [editing, setEditing] = useState<ShoppingItem | null>(null);
  const [deleting, setDeleting] = useState<ShoppingItem | null>(null);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    try {
      await addItem({ title, amount: Number(amount) }).unwrap();
      setTitle("");
      setAmount("");
    } catch {
      // error shown under the form
    }
  }

  async function handleDelete(withExpense: boolean) {
    if (!deleting) return;
    try {
      await deleteItem({ id: deleting.id, withExpense }).unwrap();
      showToast(withExpense ? "Удалено, деньги вернулись на счёт" : "Удалено из списка");
    } catch {
      showToast("Не удалось удалить", "error");
    } finally {
      setDeleting(null);
    }
  }

  if (!items) {
    return isError ? <ErrorState onRetry={refetch} /> : <Spinner />;
  }

  const planned = items.filter((i) => !i.boughtAt);
  const bought = items.filter((i) => i.boughtAt);

  const row = (item: ShoppingItem) => (
    <div key={item.id} className={styles.row}>
      <span className={item.boughtAt ? styles.done : styles.title}>{item.title}</span>
      <span className={styles.amount}>{format(item.amount)}</span>
      {!item.boughtAt && (
        <>
          <button className={styles.buy} title="Куплено" onClick={() => setBuying(item)}>
            <Check size={16} />
          </button>
        </>
      )}
      <button className={styles.iconButton} title="Изменить" onClick={() => setEditing(item)}>
        <Pencil size={14} />
      </button>
      <button className={styles.iconButton} title="Удалить" onClick={() => setDeleting(item)}>
        <Trash2 size={14} />
      </button>
    </div>
  );

  return (
    <div>
      <h1>Покупки</h1>

      <Card className={styles.block}>
        <form className={styles.form} onSubmit={handleAdd}>
          <Input id="new-title" label="Что купить" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input
            id="new-amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            label="Сумма"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <Button type="submit" disabled={adding}>
            <Plus size={16} /> Добавить
          </Button>
        </form>
        {addError && <p className={styles.error}>{getErrorMessage(addError)}</p>}
      </Card>

      {items.length === 0 && <EmptyState title="Список пуст" description="Запишите, что собираетесь купить." />}

      {planned.length > 0 && (
        <Card className={styles.block}>
          <div className={styles.total}>Нужно на покупки: {format(planned.reduce((s, i) => s + i.amount, 0))}</div>
          {planned.map(row)}
        </Card>
      )}

      {bought.length > 0 && (
        <Card className={styles.block}>
          <h3>Куплено</h3>
          {bought.map(row)}
        </Card>
      )}

      {buying && <BuyForm item={buying} onClose={() => setBuying(null)} />}
      {editing && <EditItemForm item={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <Modal open onClose={() => setDeleting(null)} title={`Удалить «${deleting.title}»?`}>
          <div className={styles.choices}>
            {deleting.boughtAt ? (
              <>
                <p>Расход можно оставить в операциях или удалить и вернуть деньги на счёт.</p>
                <Button variant="secondary" onClick={() => handleDelete(false)}>
                  Только из списка
                </Button>
                <Button variant="danger" onClick={() => handleDelete(true)}>
                  Вместе с расходом
                </Button>
              </>
            ) : (
              <Button variant="danger" onClick={() => handleDelete(false)}>
                Удалить
              </Button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
