import { Banknote, CreditCard, Lock, type LucideIcon } from "lucide-react";

export const ACCOUNT_TYPES = ["CARD", "CASH", "DEPOSIT"] as const;

export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  CARD: "Карта",
  CASH: "Наличные",
  DEPOSIT: "Депозит",
};

export interface AccountTypeIcon {
  icon: LucideIcon;
  bg: string;
  color: string;
}

export const ACCOUNT_TYPE_ICONS: Record<AccountType, AccountTypeIcon> = {
  CARD: { icon: CreditCard, bg: "var(--color-primary-light)", color: "var(--color-primary)" },
  CASH: { icon: Banknote, bg: "var(--color-mint-light)", color: "var(--color-mint)" },
  DEPOSIT: { icon: Lock, bg: "var(--color-accent-light)", color: "var(--color-accent)" },
};
