import { useState } from "react";
import { Plus } from "lucide-react";
import type { Transaction } from "../../types/models";
import type { ListTransactionsParams } from "../../api/transactionsApi";
import { useDeleteTransactionMutation, useListTransactionsQuery } from "../../api/transactionsApi";
import { useListAccountsQuery } from "../../api/accountsApi";
import { TransactionFilters } from "./components/TransactionFilters";
import { TransactionsList } from "./components/TransactionsList";
import { TransactionFormModal } from "./components/TransactionFormModal";
import { Button } from "../../components/ui/Button";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { useToast } from "../../components/ui/Toast";
import styles from "./TransactionsPage.module.css";

const PAGE_SIZE = 20;

export function TransactionsPage() {
  const [filters, setFilters] = useState<ListTransactionsParams>({ page: 1, pageSize: PAGE_SIZE });
  const { data, isLoading } = useListTransactionsQuery(filters);
  const { data: accounts } = useListAccountsQuery();
  const [deleteTransaction] = useDeleteTransactionMutation();
  const { showToast } = useToast();

  // undefined: closed, null: creating
  const [editing, setEditing] = useState<Transaction | null | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteTransaction(deleteTarget.id).unwrap();
      showToast("Операция удалена, баланс обновлён");
    } catch {
      showToast("Не удалось удалить операцию", "error");
    } finally {
      setDeleteTarget(null);
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / (filters.pageSize ?? PAGE_SIZE))) : 1;

  return (
    <div>
      <div className={styles.header}>
        <h1>Операции</h1>
        <Button onClick={() => setEditing(null)}>
          <Plus size={16} /> Новая операция
        </Button>
      </div>

      <TransactionFilters filters={filters} onChange={setFilters} />

      {isLoading && <Spinner />}

      {!isLoading && data?.data.length === 0 && (
        <EmptyState title="Операций не найдено" description="Измените фильтры или добавьте новую операцию." />
      )}

      {!isLoading && data && data.data.length > 0 && (
        <>
          <TransactionsList transactions={data.data} accounts={accounts ?? []} onEdit={setEditing} onDelete={setDeleteTarget} />
          {totalPages > 1 && (
            <div className={styles.pagination}>
              <Button
                variant="secondary"
                disabled={filters.page === 1}
                onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
              >
                Назад
              </Button>
              <span>
                Стр. {filters.page ?? 1} из {totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={(filters.page ?? 1) >= totalPages}
                onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
              >
                Вперёд
              </Button>
            </div>
          )}
        </>
      )}

      {editing !== undefined && (
        <TransactionFormModal transaction={editing} onClose={() => setEditing(undefined)} />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить операцию?"
        description="Баланс счёта будет автоматически пересчитан."
        confirmLabel="Удалить"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
