import { CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import type { TrendPoint } from "../../../types/models";
import { Card } from "../../../components/ui/Card";
import { ChartContainer } from "../../../components/charts/ChartContainer";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";

interface TrendLineChartProps {
  data: TrendPoint[];
}

export function TrendLineChart({ data }: TrendLineChartProps) {
  const format = useCurrencyFormatter();

  return (
    <Card>
      <h3>Тренд за 6 месяцев</h3>
      <ChartContainer>
        <LineChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="month" fontSize={12} stroke="var(--color-text-secondary)" />
          <YAxis fontSize={12} stroke="var(--color-text-secondary)" width={60} />
          <Tooltip formatter={(value) => format(Number(value))} />
          <Legend />
          <Line type="monotone" dataKey="income" name="Доходы" stroke="var(--color-success)" strokeWidth={2} />
          <Line type="monotone" dataKey="expense" name="Расходы" stroke="var(--color-danger)" strokeWidth={2} />
        </LineChart>
      </ChartContainer>
    </Card>
  );
}
