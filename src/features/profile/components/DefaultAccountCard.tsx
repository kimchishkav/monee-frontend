import { useListAccountsQuery, useSetDefaultAccountMutation } from "../../../api/accountsApi";
import { Select } from "../../../components/ui/Select";
import { useToast } from "../../../components/ui/Toast";

export function DefaultAccountCard() {
  const { data: accounts = [] } = useListAccountsQuery();
  const [setDefault, { isLoading }] = useSetDefaultAccountMutation();
  const { showToast } = useToast();

  async function change(value: string) {
    try {
      await setDefault(value ? Number(value) : null).unwrap();
      showToast("Основной счёт сохранён");
    } catch {
      showToast("Не удалось сохранить", "error");
    }
  }

  if (accounts.length === 0) return <p>Сначала создайте счёт в разделе «Счета».</p>;

  return (
    <Select
      id="default-account"
      label="Подставлять в новые операции и покупки"
      value={accounts.find((a) => a.isDefault)?.id ?? ""}
      onChange={(e) => change(e.target.value)}
      disabled={isLoading}
    >
      <option value="">Не выбран</option>
      {accounts.map((a) => (
        <option key={a.id} value={a.id}>
          {a.name}
          {a.isFrozen ? " (заморожен)" : ""}
        </option>
      ))}
    </Select>
  );
}
