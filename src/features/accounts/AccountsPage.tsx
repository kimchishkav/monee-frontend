import { useState } from "react";
import { Plus } from "lucide-react";
import type { Account } from "../../types/models";
import {
  useDeleteAccountMutation,
  useFreezeAccountMutation,
  useListAccountsQuery,
} from "../../api/accountsApi";
import { AccountRow } from "./components/AccountRow";
import { AccountFormModal } from "./components/AccountFormModal";
import { UnfreezeDialog } from "./components/UnfreezeDialog";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { useToast } from "../../components/ui/Toast";
import styles from "./AccountsPage.module.css";

export function AccountsPage() {
  const { data: accounts, isLoading } = useListAccountsQuery();
  const [freezeAccount] = useFreezeAccountMutation();
  const [deleteAccount] = useDeleteAccountMutation();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [unfreezeTarget, setUnfreezeTarget] = useState<Account | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Account | null>(null);
  const [freezeTarget, setFreezeTarget] = useState<Account | null>(null);

  function openCreate() {
    setEditingAccount(null);
    setFormOpen(true);
  }

  function openEdit(account: Account) {
    setEditingAccount(account);
    setFormOpen(true);
  }

  async function handleFreeze() {
    if (!freezeTarget) return;
    try {
      await freezeAccount(freezeTarget.id).unwrap();
      showToast("Счёт заморожен");
    } catch {
      showToast("Не удалось заморозить счёт", "error");
    } finally {
      setFreezeTarget(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteAccount(deleteTarget.id).unwrap();
      showToast("Счёт удалён");
    } catch {
      showToast("Не удалось удалить счёт", "error");
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <div>
      <div className={styles.header}>
        <h1>Счета</h1>
        <Button onClick={openCreate}>
          <Plus size={16} /> Новый счёт
        </Button>
      </div>

      {isLoading && <Spinner />}

      {!isLoading && accounts?.length === 0 && (
        <EmptyState title="Пока нет счетов" description="Создайте первый счёт, чтобы начать учёт финансов." />
      )}

      {accounts && accounts.length > 0 && (
        <Card className={styles.listCard}>
          {accounts.map((account) => (
            <AccountRow
              key={account.id}
              account={account}
              onEdit={() => openEdit(account)}
              onFreeze={() => setFreezeTarget(account)}
              onUnfreeze={() => setUnfreezeTarget(account)}
              onDelete={() => setDeleteTarget(account)}
            />
          ))}
        </Card>
      )}

      <AccountFormModal open={formOpen} onClose={() => setFormOpen(false)} account={editingAccount} />

      <UnfreezeDialog
        open={Boolean(unfreezeTarget)}
        account={unfreezeTarget}
        otherAccounts={accounts ?? []}
        onClose={() => setUnfreezeTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить счёт?"
        description={`Счёт «${deleteTarget?.name}» и все его операции будут удалены безвозвратно.`}
        confirmLabel="Удалить"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(freezeTarget)}
        title="Заморозить счёт?"
        description={`На счёте «${freezeTarget?.name}» будут заблокированы новые операции до разморозки.`}
        confirmLabel="Заморозить"
        onConfirm={handleFreeze}
        onCancel={() => setFreezeTarget(null)}
      />
    </div>
  );
}
