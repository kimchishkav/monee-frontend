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
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { useToast } from "../../components/ui/Toast";
import { Modal } from "../../components/ui/Modal";
import { BuyForm, EditItemForm } from "./ShoppingForms";
import { ItemFields } from "./ShoppingFields";
import { emptyItem, toRequest } from "./itemValues";
import { useListAccountsQuery } from "../../api/accountsApi";
import styles from "./ShoppingPage.module.css";

const POPULAR_STORES = ["Kaspi Магазин", "Wildberries", "Ozon"];

const monthName = (iso: string) => new Date(iso).toLocaleDateString("ru-RU", { month: "long", year: "numeric" });

export function ShoppingPage() {
  const { data: items, isError, refetch } = useListShoppingQuery();
  const [addItem, { isLoading: adding, error: addError }] = useAddShoppingMutation();
  const [deleteItem] = useDeleteShoppingMutation();
  const format = useCurrencyFormatter();
  const { showToast } = useToast();

  const { data: accounts = [] } = useListAccountsQuery();

  const [tab, setTab] = useState<"list" | "history">("list");
  const [values, setValues] = useState(emptyItem);
  const [buying, setBuying] = useState<ShoppingItem | null>(null);
  const [editing, setEditing] = useState<ShoppingItem | null>(null);
  const [deleting, setDeleting] = useState<ShoppingItem | null>(null);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    try {
      await addItem(toRequest(values)).unwrap();
      setValues(emptyItem);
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
  const bought = items
    .filter((i) => i.boughtAt)
    .sort((a, b) => Date.parse(b.boughtAt!) - Date.parse(a.boughtAt!));
  const stores = [...new Set([...items.flatMap((i) => (i.store ? [i.store] : [])), ...POPULAR_STORES])];
  const sum = (list: ShoppingItem[]) => format(list.reduce((total, i) => total + i.amount, 0));

  const months = new Map<string, ShoppingItem[]>();
  for (const item of bought) {
    const month = monthName(item.boughtAt!);
    months.set(month, [...(months.get(month) ?? []), item]);
  }

  const row = (item: ShoppingItem) => {
    const details = [
      item.boughtAt && new Date(item.boughtAt).toLocaleDateString("ru-RU"),
      item.store,
      item.quantity > 1 && `${item.quantity} шт.`,
      accounts.find((a) => a.id === item.accountId)?.name,
    ].filter(Boolean);

    return (
      <div key={item.id} className={styles.row}>
        <div className={styles.info}>
          <div className={styles.title}>{item.title}</div>
          {details.length > 0 && <div className={styles.details}>{details.join(" · ")}</div>}
        </div>
        <span className={styles.amount}>{format(item.amount)}</span>
        {!item.boughtAt && (
          <button className={styles.buy} title="Куплено" onClick={() => setBuying(item)}>
            <Check size={16} />
          </button>
        )}
        <button className={styles.iconButton} title="Изменить" onClick={() => setEditing(item)}>
          <Pencil size={14} />
        </button>
        <button className={styles.iconButton} title="Удалить" onClick={() => setDeleting(item)}>
          <Trash2 size={14} />
        </button>
      </div>
    );
  };

  return (
    <div>
      <h1>Покупки</h1>

      <div className={styles.tabs}>
        <Button variant={tab === "list" ? "primary" : "secondary"} onClick={() => setTab("list")}>
          Список
        </Button>
        <Button variant={tab === "history" ? "primary" : "secondary"} onClick={() => setTab("history")}>
          История
        </Button>
      </div>

      {tab === "list" ? (
        <>
          <Card className={styles.block}>
            <form className={styles.form} onSubmit={handleAdd}>
              <ItemFields idPrefix="new" values={values} onChange={setValues} stores={stores} />
              <Button type="submit" disabled={adding}>
                <Plus size={16} /> Добавить
              </Button>
            </form>
            {addError && <p className={styles.error}>{getErrorMessage(addError)}</p>}
          </Card>

          {planned.length === 0 ? (
            <EmptyState title="Список пуст" description="Запишите, что собираетесь купить." />
          ) : (
            <Card className={styles.block}>
              <div className={styles.total}>Нужно на покупки: {sum(planned)}</div>
              {planned.map(row)}
            </Card>
          )}
        </>
      ) : bought.length === 0 ? (
        <EmptyState title="Истории пока нет" description="Здесь появится всё, что вы отметите купленным." />
      ) : (
        [...months].map(([month, list]) => (
          <Card key={month} className={styles.block}>
            <div className={styles.month}>
              <span className={styles.monthName}>{month}</span>
              <span>{sum(list)}</span>
            </div>
            {list.map(row)}
          </Card>
        ))
      )}

      {buying && <BuyForm item={buying} onClose={() => setBuying(null)} />}
      {editing && <EditItemForm item={editing} stores={stores} onClose={() => setEditing(null)} />}
      {deleting && (
        <Modal open onClose={() => setDeleting(null)} title={`Удалить «${deleting.title}»?`}>
          <div className={styles.choices}>
            {deleting.boughtAt ? (
              <>
                <p>Расход можно оставить в операциях или удалить и вернуть деньги на счёт.</p>
                <Button variant="secondary" onClick={() => handleDelete(false)}>
                  Только из истории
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
