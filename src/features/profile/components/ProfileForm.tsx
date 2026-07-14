import { useEffect, useState, type FormEvent } from "react";
import type { User } from "../../../types/models";
import type { Currency } from "../../../constants/currencies";
import { useUpdateProfileMutation } from "../../../api/profileApi";
import { getErrorMessage } from "../../../api/getErrorMessage";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/ui/Toast";
import { CurrencySelect } from "./CurrencySelect";
import styles from "./ProfileForm.module.css";

interface ProfileFormProps {
  user: User;
}

export function ProfileForm({ user }: ProfileFormProps) {
  const [name, setName] = useState(user.name);
  const [currency, setCurrency] = useState<Currency>(user.currency as Currency);
  const [limit, setLimit] = useState(user.monthlySpendingLimit?.toString() ?? "");

  const [updateProfile, { isLoading, error }] = useUpdateProfileMutation();
  const { showToast } = useToast();

  useEffect(() => {
    setName(user.name);
    setCurrency(user.currency as Currency);
    setLimit(user.monthlySpendingLimit?.toString() ?? "");
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await updateProfile({
        name,
        currency,
        monthlySpendingLimit: limit === "" ? null : Number(limit),
      }).unwrap();
      showToast("Профиль обновлён");
    } catch {
      // error surfaced below
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
      <Input id="profile-name" label="Имя" value={name} onChange={(e) => setName(e.target.value)} required />
      <CurrencySelect value={currency} onChange={setCurrency} />
      <Input
        id="profile-limit"
        type="number"
        step="0.01"
        min="0"
        label="Месячный лимит расходов"
        placeholder="Не установлен"
        value={limit}
        onChange={(e) => setLimit(e.target.value)}
      />
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Сохраняем..." : "Сохранить"}
      </Button>
    </form>
  );
}
