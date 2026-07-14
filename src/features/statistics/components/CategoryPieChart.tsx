import { Cell, Pie, PieChart, Tooltip } from "recharts";
import type { CategoryTotal } from "../../../types/models";
import { Card } from "../../../components/ui/Card";
import { ChartContainer } from "../../../components/charts/ChartContainer";
import { EmptyState } from "../../../components/ui/EmptyState";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";
import styles from "./CategoryPieChart.module.css";

interface CategoryPieChartProps {
  title: string;
  totalLabel: string;
  data: CategoryTotal[];
}

const PALETTE = ["#5b4fe0", "#f2668f", "#8d7ffb", "#f7a9c2", "#3d34a8", "#c44d78", "#b3a8f7", "#8f2f5e"];

export function CategoryPieChart({ title, totalLabel, data }: CategoryPieChartProps) {
  const format = useCurrencyFormatter();
  const total = data.reduce((sum, row) => sum + row.total, 0);

  return (
    <Card>
      <h3>{title}</h3>
      {data.length === 0 ? (
        <EmptyState title="Нет данных за этот период" />
      ) : (
        <>
          <div className={styles.chartWrapper}>
            <ChartContainer height={220}>
              <PieChart>
                <Pie data={data} dataKey="total" nameKey="category" innerRadius={65} outerRadius={95} paddingAngle={2}>
                  {data.map((entry, index) => (
                    <Cell key={entry.category} fill={PALETTE[index % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => format(Number(value))} />
              </PieChart>
            </ChartContainer>
            <div className={styles.center}>
              <span className={styles.centerLabel}>{totalLabel}</span>
              <span className={styles.centerValue}>{format(total)}</span>
            </div>
          </div>

          <ul className={styles.legend}>
            {data.map((row, index) => (
              <li key={row.category} className={styles.legendRow}>
                <span className={styles.dot} style={{ background: PALETTE[index % PALETTE.length] }} />
                <span className={styles.legendName}>{row.category}</span>
                <span className={styles.legendPercent}>
                  {total > 0 ? Math.round((row.total / total) * 100) : 0}%
                </span>
                <span className={styles.legendAmount}>{format(row.total)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
