import { useState } from "react";
import { Plus } from "lucide-react";
import { TransactionFormModal } from "../../features/transactions/components/TransactionFormModal";
import styles from "./QuickAdd.module.css";

export function QuickAdd() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={styles.button} onClick={() => setOpen(true)} aria-label="Новая операция">
        <Plus size={26} />
      </button>
      {open && <TransactionFormModal onClose={() => setOpen(false)} />}
    </>
  );
}
