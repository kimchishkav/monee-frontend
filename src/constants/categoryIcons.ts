import {
  Bus,
  Church,
  Clapperboard,
  CreditCard,
  Gift,
  GraduationCap,
  HandCoins,
  HeartPulse,
  Home,
  Package,
  PiggyBank,
  RefreshCcw,
  Repeat,
  Shirt,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  Wallet,
  Wallet2,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { TransactionType } from "../types/models";

export interface CategoryIcon {
  icon: LucideIcon;
  bg: string;
  color: string;
}

const CATEGORY_ICONS: Record<string, CategoryIcon> = {
  Еда: { icon: UtensilsCrossed, bg: "var(--color-accent-light)", color: "var(--color-accent)" },
  Транспорт: { icon: Bus, bg: "var(--color-primary-light)", color: "var(--color-primary)" },
  Одежда: { icon: Shirt, bg: "var(--color-accent-light)", color: "var(--color-accent)" },
  "Красота и здоровье": { icon: HeartPulse, bg: "var(--color-mint-light)", color: "var(--color-mint)" },
  Развлечения: { icon: Clapperboard, bg: "var(--color-primary-light)", color: "var(--color-primary)" },
  Образование: { icon: GraduationCap, bg: "var(--color-primary-light)", color: "var(--color-primary)" },
  Коммуналка: { icon: Zap, bg: "var(--color-warning-light)", color: "var(--color-warning)" },
  Подписки: { icon: RefreshCcw, bg: "var(--color-primary-light)", color: "var(--color-primary)" },
  Рассрочки: { icon: CreditCard, bg: "var(--color-accent-light)", color: "var(--color-accent)" },
  Церковь: { icon: Church, bg: "var(--color-mint-light)", color: "var(--color-mint)" },
  Косметика: { icon: Sparkles, bg: "var(--color-accent-light)", color: "var(--color-accent)" },
  "Бытовые расходы": { icon: Home, bg: "var(--color-mint-light)", color: "var(--color-mint)" },
  Зарплата: { icon: Wallet, bg: "var(--color-mint-light)", color: "var(--color-mint)" },
  Подарок: { icon: Gift, bg: "var(--color-accent-light)", color: "var(--color-accent)" },
  "Проценты по депозиту": { icon: PiggyBank, bg: "var(--color-primary-light)", color: "var(--color-primary)" },
  Долг: { icon: HandCoins, bg: "var(--color-warning-light)", color: "var(--color-warning)" },
  Маркетплейсы: { icon: ShoppingBag, bg: "var(--color-primary-light)", color: "var(--color-primary)" },
  Прочее: { icon: Package, bg: "var(--color-surface-alt)", color: "var(--color-text-secondary)" },
};

const TRANSFER_ICON: CategoryIcon = {
  icon: Repeat,
  bg: "var(--color-primary-light)",
  color: "var(--color-primary)",
};

const DEFAULT_ICON: CategoryIcon = {
  icon: Wallet2,
  bg: "var(--color-surface-alt)",
  color: "var(--color-text-secondary)",
};

export function getCategoryIcon(category: string | null, type: TransactionType): CategoryIcon {
  if (type === "TRANSFER") return TRANSFER_ICON;
  if (category && CATEGORY_ICONS[category]) return CATEGORY_ICONS[category];
  return DEFAULT_ICON;
}
