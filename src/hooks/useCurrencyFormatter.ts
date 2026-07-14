import { useMemo } from "react";
import { useAppSelector } from "../app/hooks";

export function useCurrencyFormatter() {
  const currency = useAppSelector((state) => state.auth.user?.currency ?? "USD");

  return useMemo(() => {
    const formatter = new Intl.NumberFormat(undefined, { style: "currency", currency });
    return (value: number) => formatter.format(value);
  }, [currency]);
}
