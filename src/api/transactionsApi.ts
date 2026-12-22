import { baseApi } from "./baseApi";
import type { Transaction, TransactionType } from "../types/models";

export interface ListTransactionsParams {
  type?: TransactionType;
  category?: string;
  accountId?: number;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

export interface ListTransactionsResult {
  data: Transaction[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  accountId: number;
  toAccountId?: number;
  category?: string;
  note?: string;
  date?: string;
}

export const transactionsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listTransactions: builder.query<ListTransactionsResult, ListTransactionsParams | void>({
      query: (params) => ({ url: "/transactions", params: params ?? undefined }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((t) => ({ type: "Transaction" as const, id: t.id })),
              { type: "Transaction" as const, id: "LIST" },
            ]
          : [{ type: "Transaction" as const, id: "LIST" }],
    }),
    createTransaction: builder.mutation<Transaction, CreateTransactionInput>({
      query: (body) => ({ url: "/transactions", method: "POST", body }),
      invalidatesTags: [
        { type: "Transaction", id: "LIST" },
        { type: "Account", id: "LIST" },
        "Dashboard",
        "Statistics",
      ],
    }),
    updateTransaction: builder.mutation<void, CreateTransactionInput & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/transactions/${id}`, method: "PATCH", body }),
      invalidatesTags: [
        "Recurring",
        { type: "Transaction", id: "LIST" },
        { type: "Account", id: "LIST" },
        "Dashboard",
        "Statistics",
      ],
    }),
    deleteTransaction: builder.mutation<void, number>({
      query: (id) => ({ url: `/transactions/${id}`, method: "DELETE" }),
      invalidatesTags: [
        "Recurring",
        { type: "Transaction", id: "LIST" },
        { type: "Account", id: "LIST" },
        "Dashboard",
        "Statistics",
      ],
    }),
  }),
});

export const {
  useListTransactionsQuery,
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation,
} = transactionsApi;
