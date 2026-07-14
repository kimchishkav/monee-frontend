import type { ListTransactionsParams } from "../../../api/transactionsApi";
import { useListAccountsQuery } from "../../../api/accountsApi";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../../constants/categories";
import { Select } from "../../../components/ui/Select";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import styles from "./TransactionFilters.module.css";

interface TransactionFiltersProps {
  filters: ListTransactionsParams;
  onChange: (filters: ListTransactionsParams) => void;
}

const expenseCategorySet = new Set<string>(EXPENSE_CATEGORIES);
const ALL_CATEGORIES = [
  ...EXPENSE_CATEGORIES,
  ...INCOME_CATEGORIES.filter((c) => !expenseCategorySet.has(c)),
];

export function TransactionFilters({ filters, onChange }: TransactionFiltersProps) {
  const { data: accounts } = useListAccountsQuery();

  function update(patch: Partial<ListTransactionsParams>) {
    onChange({ ...filters, ...patch, page: 1 });
  }

  return (
    <div className={styles.bar}>
      <Select
        id="filter-type"
        label="Тип"
        value={filters.type ?? ""}
        onChange={(e) => update({ type: (e.target.value || undefined) as ListTransactionsParams["type"] })}
      >
        <option value="">Все</option>
        <option value="INCOME">Доход</option>
        <option value="EXPENSE">Расход</option>
        <option value="TRANSFER">Перевод</option>
      </Select>

      <Select
        id="filter-category"
        label="Категория"
        value={filters.category ?? ""}
        onChange={(e) => update({ category: e.target.value || undefined })}
      >
        <option value="">Все</option>
        {ALL_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </Select>

      <Select
        id="filter-account"
        label="Счёт"
        value={filters.accountId ?? ""}
        onChange={(e) => update({ accountId: e.target.value ? Number(e.target.value) : undefined })}
      >
        <option value="">Все</option>
        {accounts?.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </Select>

      <Input
        id="filter-date-from"
        type="date"
        label="С даты"
        value={filters.dateFrom?.slice(0, 10) ?? ""}
        onChange={(e) => update({ dateFrom: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
      />
      <Input
        id="filter-date-to"
        type="date"
        label="По дату"
        value={filters.dateTo?.slice(0, 10) ?? ""}
        onChange={(e) => update({ dateTo: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
      />

      <Button variant="ghost" type="button" onClick={() => onChange({ page: 1, pageSize: filters.pageSize })}>
        Сбросить
      </Button>
    </div>
  );
}
