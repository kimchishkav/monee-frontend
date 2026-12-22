import { Navigate, Route, Routes } from "react-router-dom";
import { useTheme } from "./hooks/useTheme";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { PublicOnlyRoute } from "./components/layout/PublicOnlyRoute";
import { AppLayout } from "./components/layout/AppLayout";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { DashboardPage } from "./features/dashboard/DashboardPage";
import { AccountsPage } from "./features/accounts/AccountsPage";
import { TransactionsPage } from "./features/transactions/TransactionsPage";
import { StatisticsPage } from "./features/statistics/StatisticsPage";
import { ProfilePage } from "./features/profile/ProfilePage";
import { ConverterPage } from "./features/converter/ConverterPage";
import { PaymentsPage } from "./features/payments/PaymentsPage";
import { LimitsPage } from "./features/limits/LimitsPage";
import { DebtsPage } from "./features/debts/DebtsPage";
import { ShoppingPage } from "./features/shopping/ShoppingPage";

export default function App() {
  useTheme();

  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/limits" element={<LimitsPage />} />
          <Route path="/debts" element={<DebtsPage />} />
          <Route path="/shopping" element={<ShoppingPage />} />
          <Route path="/statistics" element={<StatisticsPage />} />
          <Route path="/converter" element={<ConverterPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
