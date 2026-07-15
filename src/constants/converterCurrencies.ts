export const CONVERTER_CURRENCIES = ["USD", "EUR", "GBP", "KZT", "RUB", "KRW", "UZS", "KGS"] as const;

export type ConverterCurrency = (typeof CONVERTER_CURRENCIES)[number];

export const CURRENCY_LABELS: Record<ConverterCurrency, string> = {
  USD: "Доллар США",
  EUR: "Евро",
  GBP: "Фунт стерлингов",
  KZT: "Тенге",
  RUB: "Российский рубль",
  KRW: "Южнокорейская вона",
  UZS: "Узбекский сум",
  KGS: "Киргизский сом",
};
