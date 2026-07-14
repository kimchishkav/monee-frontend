import { useState } from "react";
import { useGetByCategoryQuery, useGetSummaryQuery, useGetTrendQuery } from "../../api/statisticsApi";
import { StatsFilterBar } from "./components/StatsFilterBar";
import { CategoryPieChart } from "./components/CategoryPieChart";
import { TrendLineChart } from "./components/TrendLineChart";
import { Card } from "../../components/ui/Card";
import { useCurrencyFormatter } from "../../hooks/useCurrencyFormatter";
import styles from "./StatisticsPage.module.css";

function currentMonthValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function StatisticsPage() {
  const [month, setMonth] = useState(currentMonthValue());
  const [accountId, setAccountId] = useState<number | undefined>(undefined);
  const format = useCurrencyFormatter();

  const filters = { month, accountId };
  const { data: summary } = useGetSummaryQuery(filters);
  const { data: expenseByCategory } = useGetByCategoryQuery({ ...filters, type: "EXPENSE" });
  const { data: incomeByCategory } = useGetByCategoryQuery({ ...filters, type: "INCOME" });
  const { data: trend } = useGetTrendQuery({ accountId, months: 6 });

  return (
    <div>
      <h1>Статистика</h1>

      <StatsFilterBar month={month} accountId={accountId} onMonthChange={setMonth} onAccountChange={setAccountId} />

      <div className={styles.summaryRow}>
        <Card className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Доходы за месяц</span>
          <span className={styles.summaryValueIncome}>{format(summary?.income ?? 0)}</span>
        </Card>
        <Card className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Расходы за месяц</span>
          <span className={styles.summaryValueExpense}>{format(summary?.expense ?? 0)}</span>
        </Card>
      </div>

      <div className={styles.chartsRow}>
        <CategoryPieChart title="Расходы по категориям" totalLabel="Всего расходов" data={expenseByCategory ?? []} />
        <CategoryPieChart title="Доходы по категориям" totalLabel="Всего доходов" data={incomeByCategory ?? []} />
      </div>

      <TrendLineChart data={trend ?? []} />
    </div>
  );
}
