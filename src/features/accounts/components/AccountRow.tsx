import { Pencil, Snowflake, Trash2, Unlock } from "lucide-react";
import type { Account } from "../../../types/models";
import { ACCOUNT_TYPE_ICONS, ACCOUNT_TYPE_LABELS } from "../../../constants/accountTypes";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";
import { IconAvatar } from "../../../components/ui/IconAvatar";
import styles from "./AccountRow.module.css";

interface AccountRowProps {
  account: Account;
  onEdit: () => void;
  onDelete: () => void;
  onFreeze: () => void;
  onUnfreeze: () => void;
}

export function AccountRow({ account, onEdit, onDelete, onFreeze, onUnfreeze }: AccountRowProps) {
  const format = useCurrencyFormatter();
  const icon = ACCOUNT_TYPE_ICONS[account.type];

  return (
    <div className={styles.row}>
      <div className={styles.mainLine}>
        <IconAvatar icon={icon.icon} bg={icon.bg} color={icon.color} size={44} />

        <div className={styles.info}>
          <div className={styles.nameLine}>
            <span className={styles.name}>{account.name}</span>
            {account.isDefault && <span className={styles.badge}>Основной</span>}
          {account.isFrozen && <span className={styles.badge}>Заморожен</span>}
          </div>
          <div className={styles.type}>
            {ACCOUNT_TYPE_LABELS[account.type]}
            {account.notes && <span className={styles.notes}> · {account.notes}</span>}
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.balance}>{format(account.balance)}</div>

        <div className={styles.actions}>
          <button className={styles.iconButton} title="Изменить" onClick={onEdit}>
            <Pencil size={16} />
          </button>
          {account.isFrozen ? (
            <button className={styles.iconButton} title="Разморозить" onClick={onUnfreeze}>
              <Unlock size={16} />
            </button>
          ) : (
            <button className={styles.iconButton} title="Заморозить" onClick={onFreeze}>
              <Snowflake size={16} />
            </button>
          )}
          <button className={styles.iconButtonDanger} title="Удалить" onClick={onDelete}>
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
