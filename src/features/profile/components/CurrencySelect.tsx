import { CURRENCIES, type Currency } from "../../../constants/currencies";
import { Select } from "../../../components/ui/Select";

interface CurrencySelectProps {
  value: Currency;
  onChange: (value: Currency) => void;
}

export function CurrencySelect({ value, onChange }: CurrencySelectProps) {
  return (
    <Select id="currency" label="Валюта" value={value} onChange={(e) => onChange(e.target.value as Currency)}>
      {CURRENCIES.map((currency) => (
        <option key={currency} value={currency}>
          {currency}
        </option>
      ))}
    </Select>
  );
}
