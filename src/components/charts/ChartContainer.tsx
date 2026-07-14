import type { ReactElement } from "react";
import { ResponsiveContainer } from "recharts";
import styles from "./ChartContainer.module.css";

interface ChartContainerProps {
  height?: number;
  children: ReactElement;
}

export function ChartContainer({ height = 260, children }: ChartContainerProps) {
  return (
    <div className={styles.wrapper} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}
