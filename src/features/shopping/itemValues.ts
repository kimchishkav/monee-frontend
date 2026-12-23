export interface ItemValues {
  title: string;
  store: string;
  quantity: string;
  amount: string;
}

export const emptyItem: ItemValues = { title: "", store: "", quantity: "1", amount: "" };

export const toRequest = (values: ItemValues) => ({
  title: values.title,
  store: values.store.trim() || null,
  quantity: Number(values.quantity) || 1,
  amount: Number(values.amount),
});
