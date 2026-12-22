import {
  ArrowLeftRight,
  CalendarClock,
  CreditCard,
  Gauge,
  HandCoins,
  LayoutDashboard,
  ListChecks,
  PieChart,
  ShoppingCart,
  User,
  type LucideIcon,
} from "lucide-react";

export const navLinks: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/dashboard", label: "Главная", icon: LayoutDashboard },
  { to: "/accounts", label: "Счета", icon: CreditCard },
  { to: "/transactions", label: "Операции", icon: ListChecks },
  { to: "/payments", label: "Платежи", icon: CalendarClock },
  { to: "/shopping", label: "Покупки", icon: ShoppingCart },
  { to: "/limits", label: "Лимиты", icon: Gauge },
  { to: "/debts", label: "Долги", icon: HandCoins },
  { to: "/statistics", label: "Статистика", icon: PieChart },
  { to: "/converter", label: "Конвертер", icon: ArrowLeftRight },
  { to: "/profile", label: "Профиль", icon: User },
];
