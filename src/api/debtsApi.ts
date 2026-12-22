import { baseApi } from "./baseApi";

export type DebtDirection = "OWED_TO_ME" | "I_OWE";

export interface Debt {
  id: number;
  person: string;
  direction: DebtDirection;
  amount: number;
  repaid: number;
  dueDate: string | null;
  note: string | null;
  createdAt: string;
}

export interface DebtFields {
  person: string;
  amount: number;
  dueDate: string | null;
  note: string | null;
}

const MONEY_MOVED = ["Debts", "Account", "Transaction", "Dashboard", "Statistics"] as const;

export const debtsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listDebts: builder.query<Debt[], void>({
      query: () => "/debts",
      transformResponse: (response: { data: Debt[] }) => response.data,
      // Deleting an operation or an account invalidates "Statistics" and can reopen a debt.
      providesTags: ["Debts", "Statistics"],
    }),
    createDebt: builder.mutation<void, DebtFields & { direction: DebtDirection; accountId: number | null }>({
      query: (body) => ({ url: "/debts", method: "POST", body }),
      invalidatesTags: [...MONEY_MOVED],
    }),
    updateDebt: builder.mutation<void, DebtFields & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/debts/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Debts"],
    }),
    deleteDebt: builder.mutation<void, number>({
      query: (id) => ({ url: `/debts/${id}`, method: "DELETE" }),
      invalidatesTags: ["Debts"],
    }),
    repayDebt: builder.mutation<void, { id: number; amount: number; accountId: number | null }>({
      query: ({ id, ...body }) => ({ url: `/debts/${id}/repay`, method: "POST", body }),
      invalidatesTags: [...MONEY_MOVED],
    }),
  }),
});

export const {
  useListDebtsQuery,
  useCreateDebtMutation,
  useUpdateDebtMutation,
  useDeleteDebtMutation,
  useRepayDebtMutation,
} = debtsApi;
