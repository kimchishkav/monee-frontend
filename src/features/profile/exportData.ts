import type { AppDispatch } from "../../app/store";
import { accountsApi } from "../../api/accountsApi";
import { transactionsApi } from "../../api/transactionsApi";
import { recurringApi, localToday } from "../../api/recurringApi";
import { debtsApi } from "../../api/debtsApi";
import { limitsApi } from "../../api/limitsApi";
import { shoppingApi } from "../../api/shoppingApi";
import { ACCOUNT_TYPE_LABELS } from "../../constants/accountTypes";
import type { Transaction } from "../../types/models";

const fresh = { subscribe: false, forceRefetch: true };
const TYPE_LABELS = { INCOME: "Доход", EXPENSE: "Расход", TRANSFER: "Перевод" };

const text = (value: string | null) => ({ type: String, value: value ?? "" });
const money = (value: number) => ({ type: Number, value, format: "#,##0.00" });
/** The user's calendar day, stored as UTC because that is how Excel cells are written. */
function day(iso: string) {
  const d = new Date(iso);
  return { type: Date, value: new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), format: "dd.mm.yyyy" };
}

function sheet(name: string, titles: string[], rows: object[][]) {
  return {
    sheet: name,
    data: [titles.map((value) => ({ value, fontWeight: "bold" as const })), ...rows],
    columns: titles.map(() => ({ width: 20 })),
  };
}

async function allTransactions(dispatch: AppDispatch): Promise<Transaction[]> {
  const all: Transaction[] = [];
  for (let page = 1; ; page += 1) {
    const result = await dispatch(
      transactionsApi.endpoints.listTransactions.initiate({ page, pageSize: 100 }, fresh),
    ).unwrap();
    all.push(...result.data);
    if (all.length >= result.total || result.data.length === 0) return all;
  }
}

export async function exportToExcel(dispatch: AppDispatch) {
  const [accounts, transactions, payments, debts, limits, shopping, { default: writeExcel }] = await Promise.all([
    dispatch(accountsApi.endpoints.listAccounts.initiate(undefined, fresh)).unwrap(),
    allTransactions(dispatch),
    dispatch(recurringApi.endpoints.listRecurring.initiate(localToday(), fresh)).unwrap(),
    dispatch(debtsApi.endpoints.listDebts.initiate(undefined, fresh)).unwrap(),
    dispatch(limitsApi.endpoints.listLimits.initiate(undefined, fresh)).unwrap(),
    dispatch(shoppingApi.endpoints.listShopping.initiate(undefined, fresh)).unwrap(),
    // Loaded only when someone actually exports.
    import("write-excel-file/browser"),
  ]);
  const accountName = (id: number | null) => accounts.find((a) => a.id === id)?.name ?? "";

  const sheets = [
    sheet(
      "Операции",
      ["Дата", "Тип", "Категория", "Сумма", "Счёт", "На счёт", "Заметка"],
      transactions.map((t) => [
        day(t.date),
        text(TYPE_LABELS[t.type]),
        text(t.category),
        money(t.amount),
        text(accountName(t.accountId)),
        text(accountName(t.toAccountId)),
        text(t.note),
      ]),
    ),
    sheet(
      "Счета",
      ["Название", "Тип", "Баланс", "Заморожен", "Заметки"],
      accounts.map((a) => [
        text(a.name),
        text(ACCOUNT_TYPE_LABELS[a.type]),
        money(a.balance),
        text(a.isFrozen ? "да" : "нет"),
        text(a.notes),
      ]),
    ),
    sheet(
      "Долги",
      ["Кто", "Чей долг", "Сумма", "Возвращено", "Вернуть до", "Заметка"],
      debts.map((d) => [
        text(d.person),
        text(d.direction === "I_OWE" ? "Мой" : "Мне должны"),
        money(d.amount),
        money(d.repaid),
        text(d.dueDate),
        text(d.note),
      ]),
    ),
    sheet(
      "Платежи",
      ["Название", "Сумма", "День месяца", "Категория", "Оплачено раз", "Всего месяцев"],
      payments.map((p) => [
        text(p.title),
        money(p.amount),
        { type: Number, value: p.dayOfMonth },
        text(p.category),
        { type: Number, value: p.paidCount },
        text(p.totalPayments === null ? "без срока" : String(p.totalPayments)),
      ]),
    ),
    sheet(
      "Покупки",
      ["Что купить", "Где", "Штук", "Сумма", "Куплено", "Счёт"],
      shopping.map((i) => [
        text(i.title),
        text(i.store),
        { type: Number, value: i.quantity },
        money(i.amount),
        i.boughtAt ? day(i.boughtAt) : text("нет"),
        text(accountName(i.accountId)),
      ]),
    ),
    sheet(
      "Лимиты",
      ["Категория", "Лимит в месяц", "Потрачено в этом месяце"],
      limits.map((l) => [text(l.category), money(l.amount), money(l.spent)]),
    ),
  ];

  await writeExcel(sheets as never).toFile(`monee-${localToday()}.xlsx`);
}
