import type { Transaction } from "../../../types/models";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";
import { getCategoryIcon } from "../../../constants/categoryIcons";
import { Card } from "../../../components/ui/Card";
import { IconAvatar } from "../../../components/ui/IconAvatar";
import { EmptyState } from "../../../components/ui/EmptyState";
import styles from "./LastTransactionsList.module.css";

interface LastTransactionsListProps {
  transactions: Transaction[];
}

const TYPE_LABELS: Record<Transaction["type"], string> = {
  INCOME: "Доход",
  EXPENSE: "Расход",
  TRANSFER: "Перевод",
};

export function LastTransactionsList({ transactions }: LastTransactionsListProps) {
  const format = useCurrencyFormatter();

  return (
    <Card>
      <h3>Последние операции</h3>
      {transactions.length === 0 ? (
        <EmptyState title="Операций ещё нет" />
      ) : (
        <ul className={styles.list}>
          {transactions.map((tx) => {
            const icon = getCategoryIcon(tx.category, tx.type);
            return (
              <li key={tx.id} className={styles.item}>
                <div className={styles.left}>
                  <IconAvatar icon={icon.icon} bg={icon.bg} color={icon.color} size={38} />
                  <div>
                    <div className={styles.type}>{tx.category ?? TYPE_LABELS[tx.type]}</div>
                    <div className={styles.date}>{new Date(tx.date).toLocaleDateString()}</div>
                  </div>
                </div>
                <span className={tx.type === "INCOME" ? styles.positive : styles.negative}>
                  {tx.type === "EXPENSE" ? "-" : tx.type === "INCOME" ? "+" : ""}
                  {format(tx.amount)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
