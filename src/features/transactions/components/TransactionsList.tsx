import { ArrowRight, Pencil, X } from "lucide-react";
import type { Account, Transaction } from "../../../types/models";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";
import { getCategoryIcon } from "../../../constants/categoryIcons";
import { IconAvatar } from "../../../components/ui/IconAvatar";
import styles from "./TransactionsList.module.css";

interface TransactionsListProps {
  transactions: Transaction[];
  accounts: Account[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

const TYPE_LABELS: Record<Transaction["type"], string> = {
  INCOME: "Доход",
  EXPENSE: "Расход",
  TRANSFER: "Перевод",
};

function groupByDate(transactions: Transaction[]): [string, Transaction[]][] {
  const groups = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    const key = new Date(tx.date).toDateString();
    const list = groups.get(key) ?? [];
    list.push(tx);
    groups.set(key, list);
  }
  return Array.from(groups.entries());
}

export function TransactionsList({ transactions, accounts, onEdit, onDelete }: TransactionsListProps) {
  const format = useCurrencyFormatter();
  const accountName = (id: number) => accounts.find((a) => a.id === id)?.name ?? `#${id}`;
  const groups = groupByDate(transactions);

  return (
    <div className={styles.wrapper}>
      {groups.map(([dateKey, txs]) => (
        <div key={dateKey} className={styles.group}>
          <div className={styles.dateHeader}>
            {new Date(dateKey).toLocaleDateString(undefined, {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
          {txs.map((tx) => {
            const icon = getCategoryIcon(tx.category, tx.type);
            return (
              <div key={tx.id} className={styles.row}>
                <IconAvatar icon={icon.icon} bg={icon.bg} color={icon.color} size={42} />
                <div className={styles.info}>
                  <div className={styles.title}>{tx.category ?? TYPE_LABELS[tx.type]}</div>
                  <div className={styles.subtitle}>
                    {tx.type === "TRANSFER" ? (
                      <span className={styles.transferRoute}>
                        {accountName(tx.accountId)} <ArrowRight size={12} /> {accountName(tx.toAccountId!)}
                      </span>
                    ) : (
                      accountName(tx.accountId)
                    )}
                    {tx.note && ` · ${tx.note}`}
                  </div>
                </div>
                <span className={tx.type === "INCOME" ? styles.positive : styles.negative}>
                  {tx.type === "EXPENSE" ? "-" : tx.type === "INCOME" ? "+" : ""}
                  {format(tx.amount)}
                </span>
                <div className={styles.actions}>
                  {!tx.isDebt && (
                    <button className={styles.editButton} title="Изменить" onClick={() => onEdit(tx)}>
                      <Pencil size={14} />
                    </button>
                  )}
                  <button className={styles.deleteButton} title="Удалить" onClick={() => onDelete(tx)}>
                    <X size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
