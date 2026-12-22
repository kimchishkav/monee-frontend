import {
  ArrowLeftRight,
  CalendarClock,
  CreditCard,
  LayoutDashboard,
  ListChecks,
  PieChart,
  User,
  type LucideIcon,
} from "lucide-react";

export const navLinks: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/dashboard", label: "Главная", icon: LayoutDashboard },
  { to: "/accounts", label: "Счета", icon: CreditCard },
  { to: "/transactions", label: "Операции", icon: ListChecks },
  { to: "/payments", label: "Платежи", icon: CalendarClock },
  { to: "/statistics", label: "Статистика", icon: PieChart },
  { to: "/converter", label: "Конвертер", icon: ArrowLeftRight },
  { to: "/profile", label: "Профиль", icon: User },
];
