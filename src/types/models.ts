import type { AccountType } from "../constants/accountTypes";

export interface User {
  id: number;
  name: string;
  email: string;
  currency: string;
  monthlySpendingLimit: number | null;
  theme: "light" | "dark";
  avatarBase64: string | null;
  createdAt: string;
}

export interface Account {
  id: number;
  name: string;
  type: AccountType;
  balance: number;
  notes: string | null;
  isFrozen: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = "INCOME" | "EXPENSE" | "TRANSFER";

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  category: string | null;
  accountId: number;
  toAccountId: number | null;
  note: string | null;
  date: string;
  createdAt: string;
  isDebt: boolean;
}

export interface DashboardData {
  activeBalance: number;
  frozenBalance: number;
  currentMonth: { income: number; expense: number };
  previousMonth: { income: number; expense: number };
  incomeChangePercent: number | null;
  expenseChangePercent: number | null;
  expensesByDay: { day: number; total: number }[];
  lastTransactions: Transaction[];
  spendingLimit: number | null;
  currentMonthExpense: number;
  spendingLimitExceeded: boolean;
}

export interface StatisticsSummary {
  income: number;
  expense: number;
}

export interface CategoryTotal {
  category: string;
  total: number;
}

export interface TrendPoint {
  month: string;
  income: number;
  expense: number;
}
