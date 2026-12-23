export interface ItemValues {
  title: string;
  store: string;
  /** Empty means one. */
  quantity: string;
  /** Total for all units. */
  amount: string;
  /** Kept unrounded, so changing the quantity back and forth does not drift. */
  unitPrice: number | null;
}

export const emptyItem: ItemValues = { title: "", store: "", quantity: "", amount: "", unitPrice: null };

export const unitsOf = (quantity: string) => Math.max(1, Math.floor(Number(quantity)) || 1);

export function withAmount(values: ItemValues, amount: string): ItemValues {
  const unitPrice = amount === "" ? null : Number(amount) / unitsOf(values.quantity);
  return { ...values, amount, unitPrice };
}

export function withQuantity(values: ItemValues, quantity: string): ItemValues {
  if (values.unitPrice === null) return { ...values, quantity };
  const total = Math.round(values.unitPrice * unitsOf(quantity) * 100) / 100;
  return { ...values, quantity, amount: String(total) };
}

export const toRequest = (values: ItemValues) => ({
  title: values.title,
  store: values.store.trim() || null,
  quantity: unitsOf(values.quantity),
  amount: Number(values.amount),
});
