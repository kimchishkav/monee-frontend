import { useMemo, useState } from "react";
import { useAppSelector } from "../../app/hooks";
import { useGetRatesQuery } from "../../api/currencyApi";
import {
  CONVERTER_CURRENCIES,
  CURRENCY_LABELS,
  CURRENCY_SYMBOLS,
  type ConverterCurrency,
} from "../../constants/converterCurrencies";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Spinner } from "../../components/ui/Spinner";
import styles from "./ConverterPage.module.css";

function formatAmount(amount: number, currency: ConverterCurrency): string {
  const number = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: amount >= 1000 ? 0 : 2,
  }).format(amount);
  const { symbol, position } = CURRENCY_SYMBOLS[currency];
  return position === "prefix" ? `${symbol}${number}` : `${number} ${symbol}`;
}

function isConverterCurrency(value: string): value is ConverterCurrency {
  return (CONVERTER_CURRENCIES as readonly string[]).includes(value);
}

export function ConverterPage() {
  const profileCurrency = useAppSelector((state) => state.auth.user?.currency ?? "KZT");
  const defaultFrom = isConverterCurrency(profileCurrency) ? profileCurrency : "KZT";

  const [amount, setAmount] = useState("1000");
  const [from, setFrom] = useState<ConverterCurrency>(defaultFrom);

  const { data, isLoading, isError } = useGetRatesQuery(from);

  const numericAmount = Number(amount) || 0;

  const results = useMemo(() => {
    if (!data) return [];
    // Show every supported currency except the one being converted from —
    // switching "from" moves that currency out of the results and brings
    // whichever one it replaced back in.
    return CONVERTER_CURRENCIES.filter((currency) => currency !== from).map((currency) => ({
      currency,
      value: (data.rates[currency] ?? 0) * numericAmount,
    }));
  }, [data, numericAmount, from]);

  return (
    <div>
      <h1>Конвертер валют</h1>

      <Card className={styles.formCard}>
        <div className={styles.form}>
          <Input
            id="converter-amount"
            type="number"
            min="0"
            step="0.01"
            label="Сумма"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Select
            id="converter-from"
            label="Из валюты"
            value={from}
            onChange={(e) => setFrom(e.target.value as ConverterCurrency)}
          >
            {CONVERTER_CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>
                {CURRENCY_SYMBOLS[currency].symbol} — {CURRENCY_LABELS[currency]}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {isLoading && <Spinner />}

      {isError && (
        <Card className={styles.error}>Не удалось получить курсы валют. Попробуйте обновить страницу позже.</Card>
      )}

      {data && (
        <>
          <div className={styles.resultsGrid}>
            {results.map((result) => (
              <Card key={result.currency} className={styles.resultCard}>
                <div className={styles.resultLabel}>{CURRENCY_LABELS[result.currency]}</div>
                <div className={styles.resultValue}>{formatAmount(result.value, result.currency)}</div>
                <div className={styles.resultCode}>{CURRENCY_SYMBOLS[result.currency].symbol}</div>
              </Card>
            ))}
          </div>
          <p className={styles.updated}>
            Курсы обновлены: {new Date(data.updatedAt).toLocaleString()} · источник: exchangerate-api.com
          </p>
        </>
      )}
    </div>
  );
}
