import { useListAccountsQuery } from "../../../api/accountsApi";
import { Select } from "../../../components/ui/Select";
import styles from "./StatsFilterBar.module.css";

interface StatsFilterBarProps {
  month: string;
  accountId: number | undefined;
  onMonthChange: (month: string) => void;
  onAccountChange: (accountId: number | undefined) => void;
}

export function StatsFilterBar({ month, accountId, onMonthChange, onAccountChange }: StatsFilterBarProps) {
  const { data: accounts } = useListAccountsQuery();

  return (
    <div className={styles.bar}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="stats-month">
          Месяц
        </label>
        <input
          id="stats-month"
          type="month"
          value={month}
          onChange={(e) => onMonthChange(e.target.value)}
          className={styles.monthInput}
        />
      </div>
      <Select
        id="stats-account"
        label="Счёт"
        value={accountId ?? ""}
        onChange={(e) => onAccountChange(e.target.value ? Number(e.target.value) : undefined)}
      >
        <option value="">Все счета</option>
        {accounts?.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </Select>
    </div>
  );
}
