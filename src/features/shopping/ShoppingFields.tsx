import { Input } from "../../components/ui/Input";
import type { ItemValues } from "./itemValues";

interface ItemFieldsProps {
  idPrefix: string;
  values: ItemValues;
  onChange: (values: ItemValues) => void;
  /** Offered as hints in "Где купить". */
  stores: string[];
}

export function ItemFields({ idPrefix, values, onChange, stores }: ItemFieldsProps) {
  const set = (patch: Partial<ItemValues>) => onChange({ ...values, ...patch });

  return (
    <>
      <Input
        id={`${idPrefix}-title`}
        label="Что купить"
        value={values.title}
        onChange={(e) => set({ title: e.target.value })}
        required
      />
      <Input
        id={`${idPrefix}-store`}
        label="Где купить"
        list={`${idPrefix}-stores`}
        value={values.store}
        onChange={(e) => set({ store: e.target.value })}
      />
      <datalist id={`${idPrefix}-stores`}>
        {stores.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <Input
        id={`${idPrefix}-quantity`}
        type="number"
        inputMode="numeric"
        min="1"
        step="1"
        label="Штук"
        value={values.quantity}
        onChange={(e) => set({ quantity: e.target.value })}
        required
      />
      <Input
        id={`${idPrefix}-amount`}
        type="number"
        inputMode="decimal"
        step="0.01"
        min="0.01"
        label="Сумма за всё"
        value={values.amount}
        onChange={(e) => set({ amount: e.target.value })}
        required
      />
    </>
  );
}
