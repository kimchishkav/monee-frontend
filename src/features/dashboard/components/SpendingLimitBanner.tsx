import { TriangleAlert } from "lucide-react";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";
import styles from "./SpendingLimitBanner.module.css";

interface SpendingLimitBannerProps {
  currentMonthExpense: number;
  spendingLimit: number;
}

export function SpendingLimitBanner({ currentMonthExpense, spendingLimit }: SpendingLimitBannerProps) {
  const format = useCurrencyFormatter();

  return (
    <div className={styles.banner}>
      <TriangleAlert size={18} />
      Превышен месячный лимит расходов: {format(currentMonthExpense)} из {format(spendingLimit)}
    </div>
  );
}
