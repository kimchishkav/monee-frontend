export const CONVERTER_CURRENCIES = ["USD", "EUR", "CNY", "KZT", "RUB", "KRW", "UZS", "KGS"] as const;

export type ConverterCurrency = (typeof CONVERTER_CURRENCIES)[number];

export const CURRENCY_LABELS: Record<ConverterCurrency, string> = {
  USD: "Доллар США",
  EUR: "Евро",
  CNY: "Китайский юань",
  KZT: "Тенге",
  RUB: "Российский рубль",
  KRW: "Южнокорейская вона",
  UZS: "Узбекский сум",
  KGS: "Киргизский сом",
};

// Intl.NumberFormat's built-in currency symbols are inconsistent across
// browsers for some of these (KZT/UZS/KGS especially) — spell them out
// explicitly instead of relying on ICU data, and note whether the symbol
// conventionally goes before or after the number.
export const CURRENCY_SYMBOLS: Record<ConverterCurrency, { symbol: string; position: "prefix" | "suffix" }> = {
  USD: { symbol: "$", position: "prefix" },
  EUR: { symbol: "€", position: "prefix" },
  CNY: { symbol: "¥", position: "prefix" },
  KZT: { symbol: "₸", position: "suffix" },
  RUB: { symbol: "₽", position: "suffix" },
  KRW: { symbol: "₩", position: "prefix" },
  UZS: { symbol: "сум", position: "suffix" },
  KGS: { symbol: "сом", position: "suffix" },
};
