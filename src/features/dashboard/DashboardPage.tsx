import { Heart, Lock, PieChart, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { useGetDashboardQuery } from "../../api/dashboardApi";
import { useListAccountsQuery } from "../../api/accountsApi";
import { useCurrencyFormatter } from "../../hooks/useCurrencyFormatter";
import { BalanceByType } from "./components/BalanceByType";
import { DashboardGreeting } from "./components/DashboardGreeting";
import { ExpensesByDayChart } from "./components/ExpensesByDayChart";
import { LastTransactionsList } from "./components/LastTransactionsList";
import { SpendingLimitBanner } from "./components/SpendingLimitBanner";
import { UpcomingPayments } from "./components/UpcomingPayments";
import { LimitAlerts } from "./components/LimitAlerts";
import { StatCard } from "../../components/ui/StatCard";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import styles from "./DashboardPage.module.css";

function ChangeSubtitle({ value }: { value: number | null }) {
  if (value === null) return <>Нет данных за прошлый месяц</>;
  const Icon = value >= 0 ? TrendingUp : TrendingDown;
  return (
    <span className={styles.change}>
      <Icon size={14} /> {Math.abs(value)}% к прошлому месяцу
    </span>
  );
}

export function DashboardPage() {
  const { data, isError, refetch } = useGetDashboardQuery();
  const { data: accounts } = useListAccountsQuery();
  const format = useCurrencyFormatter();

  if (!data) {
    return isError ? <ErrorState onRetry={refetch} /> : <Spinner />;
  }

  const activeCount = accounts?.filter((a) => !a.isFrozen).length ?? 0;
  const frozenCount = accounts?.filter((a) => a.isFrozen).length ?? 0;

  return (
    <div>
      <DashboardGreeting />

      {data.spendingLimitExceeded && data.spendingLimit !== null && (
        <SpendingLimitBanner currentMonthExpense={data.currentMonthExpense} spendingLimit={data.spendingLimit} />
      )}

      <LimitAlerts />

      <div className={styles.statsGrid}>
        <StatCard
          label="Общий баланс"
          value={format(data.activeBalance)}
          subtitle={`${activeCount} активных счетов`}
          icon={Heart}
          bg="var(--color-accent-light)"
          color="var(--color-accent)"
        />
        <StatCard
          label="Доходы за месяц"
          value={format(data.currentMonth.income)}
          subtitle={<ChangeSubtitle value={data.incomeChangePercent} />}
          icon={Wallet}
          bg="var(--color-primary-light)"
          color="var(--color-primary)"
        />
        <StatCard
          label="Заморожено"
          value={format(data.frozenBalance)}
          subtitle={`${frozenCount} замороженных счетов`}
          icon={Lock}
          bg="var(--color-mint-light)"
          color="var(--color-mint)"
        />
        <StatCard
          label="Расходы за месяц"
          value={format(data.currentMonth.expense)}
          subtitle={<ChangeSubtitle value={data.expenseChangePercent} />}
          icon={PieChart}
          bg="var(--color-primary-light)"
          color="var(--color-primary)"
        />
      </div>

      <div className={styles.typeRow}>
        <UpcomingPayments />
      </div>

      <div className={styles.bottomRow}>
        <ExpensesByDayChart data={data.expensesByDay} />
        <LastTransactionsList transactions={data.lastTransactions} />
      </div>

      {accounts && accounts.length > 0 && (
        <div className={styles.typeRow}>
          <BalanceByType accounts={accounts} />
        </div>
      )}
    </div>
  );
}
