import type { Account } from "../../../types/models";
import { ACCOUNT_TYPES, ACCOUNT_TYPE_ICONS, ACCOUNT_TYPE_LABELS } from "../../../constants/accountTypes";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";
import { Card } from "../../../components/ui/Card";
import { IconAvatar } from "../../../components/ui/IconAvatar";
import styles from "./BalanceByType.module.css";

interface BalanceByTypeProps {
  accounts: Account[];
}

export function BalanceByType({ accounts }: BalanceByTypeProps) {
  const format = useCurrencyFormatter();

  return (
    <Card>
      <h3>Баланс по типам счетов</h3>
      <div className={styles.grid}>
        {ACCOUNT_TYPES.map((type) => {
          const typeAccounts = accounts.filter((a) => a.type === type && !a.isFrozen);
          const total = typeAccounts.reduce((sum, a) => sum + a.balance, 0);
          const icon = ACCOUNT_TYPE_ICONS[type];

          return (
            <div key={type} className={styles.item}>
              <IconAvatar icon={icon.icon} bg={icon.bg} color={icon.color} size={40} />
              <div>
                <div className={styles.label}>{ACCOUNT_TYPE_LABELS[type]}</div>
                <div className={styles.value}>{format(total)}</div>
                <div className={styles.count}>{typeAccounts.length} активных счетов</div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
