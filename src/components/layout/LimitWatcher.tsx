import { useEffect, useRef } from "react";
import { useListLimitsQuery } from "../../api/limitsApi";
import { useCurrencyFormatter } from "../../hooks/useCurrencyFormatter";
import { useToast } from "../ui/Toast";

/** Pops a message the moment a category goes over its limit, wherever the spending was added. */
export function LimitWatcher() {
  const { data } = useListLimitsQuery();
  const format = useCurrencyFormatter();
  const { showToast } = useToast();
  // null until the first load: limits already exceeded then are shown by the bell and the dashboard.
  const exceeded = useRef<Set<number> | null>(null);

  useEffect(() => {
    if (!data) return;
    const over = data.filter((l) => l.spent > l.amount);
    if (exceeded.current) {
      for (const limit of over) {
        if (!exceeded.current.has(limit.id)) {
          showToast(`Лимит «${limit.category}» превышен на ${format(limit.spent - limit.amount)}`, "error");
        }
      }
    }
    exceeded.current = new Set(over.map((l) => l.id));
  }, [data, format, showToast]);

  return null;
}
