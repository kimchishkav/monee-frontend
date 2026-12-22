import type { RecurringPayment } from "../../api/recurringApi";

export function statusLabel({ status, dueDate }: RecurringPayment): string {
  const [, month, day] = dueDate.split("-");
  const date = `${day}.${month}`;
  return {
    paid: "Оплачено",
    due: `До ${date}`,
    overdue: `Просрочено с ${date}`,
    upcoming: `С ${date}`,
    completed: "Выплачено",
  }[status];
}
