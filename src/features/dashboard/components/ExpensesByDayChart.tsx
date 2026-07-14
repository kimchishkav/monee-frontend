import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../../../components/ui/Card";
import { ChartContainer } from "../../../components/charts/ChartContainer";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";
import styles from "./ExpensesByDayChart.module.css";

interface ExpensesByDayChartProps {
  data: { day: number; total: number }[];
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: { value?: number }[];
}

function ChartTooltip({ active, payload }: ChartTooltipProps) {
  const format = useCurrencyFormatter();
  if (!active || !payload?.length) return null;
  return <div className={styles.tooltip}>{format(payload[0].value ?? 0)}</div>;
}

export function ExpensesByDayChart({ data }: ExpensesByDayChartProps) {
  return (
    <Card>
      <h3>Расходы по дням</h3>
      <ChartContainer>
        <AreaChart data={data} margin={{ left: 0, right: 8, top: 16, bottom: 0 }}>
          <defs>
            <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.35} />
              <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey="day" fontSize={12} stroke="var(--color-text-secondary)" tickLine={false} axisLine={false} />
          <YAxis fontSize={12} stroke="var(--color-text-secondary)" width={60} tickLine={false} axisLine={false} />
          <Tooltip content={<ChartTooltip />} />
          <Area
            type="monotone"
            dataKey="total"
            stroke="var(--color-primary)"
            strokeWidth={3}
            fill="url(#expensesGradient)"
            dot={false}
            activeDot={{ r: 5, fill: "var(--color-primary)", stroke: "var(--color-surface)", strokeWidth: 2 }}
          />
        </AreaChart>
      </ChartContainer>
    </Card>
  );
}
