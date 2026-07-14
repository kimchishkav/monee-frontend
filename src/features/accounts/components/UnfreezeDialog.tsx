import { useState, useEffect } from "react";
import type { Account } from "../../../types/models";
import { useUnfreezeAccountMutation } from "../../../api/accountsApi";
import { getErrorMessage } from "../../../api/getErrorMessage";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/ui/Toast";
import styles from "./AccountFormModal.module.css";

interface UnfreezeDialogProps {
  open: boolean;
  account: Account | null;
  otherAccounts: Account[];
  onClose: () => void;
}

export function UnfreezeDialog({ open, account, otherAccounts, onClose }: UnfreezeDialogProps) {
  const targets = otherAccounts.filter((a) => !a.isFrozen && a.id !== account?.id);
  const [targetId, setTargetId] = useState<number | null>(targets[0]?.id ?? null);
  const [unfreeze, { isLoading, error }] = useUnfreezeAccountMutation();
  const { showToast } = useToast();

  useEffect(() => {
    if (open) {
      setTargetId(targets[0]?.id ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, account?.id]);

  async function handleConfirm() {
    if (!account || !targetId) return;
    try {
      await unfreeze({ id: account.id, targetAccountId: targetId }).unwrap();
      showToast("Счёт разморожен, баланс перенесён");
      onClose();
    } catch {
      // error shown below
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Разморозить счёт">
      {targets.length === 0 ? (
        <p>Нет других активных счетов для переноса баланса. Сначала создайте ещё один счёт.</p>
      ) : (
        <div className={styles.form}>
          {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
          <p>Остаток счёта «{account?.name}» будет переведён на выбранный счёт.</p>
          <Select
            id="target-account"
            label="Перевести остаток на"
            value={targetId ?? ""}
            onChange={(e) => setTargetId(Number(e.target.value))}
          >
            {targets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
          <Button onClick={handleConfirm} disabled={isLoading}>
            {isLoading ? "Размораживаем..." : "Разморозить"}
          </Button>
        </div>
      )}
    </Modal>
  );
}
