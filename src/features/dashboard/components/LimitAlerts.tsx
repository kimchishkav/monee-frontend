import { Link } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import { useListLimitsQuery } from "../../../api/limitsApi";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";
import styles from "./SpendingLimitBanner.module.css";

export function LimitAlerts() {
  const { data = [] } = useListLimitsQuery();
  const format = useCurrencyFormatter();

  return data
    .filter((l) => l.spent > l.amount)
    .map((l) => (
      <div key={l.id} className={styles.banner}>
        <TriangleAlert size={18} />
        <span>
          <Link to="/limits">Лимит «{l.category}»</Link> превышен: {format(l.spent)} из {format(l.amount)}
        </span>
      </div>
    ));
}
