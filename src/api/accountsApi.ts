import { baseApi } from "./baseApi";
import type { Account } from "../types/models";
import type { AccountType } from "../constants/accountTypes";

export interface CreateAccountInput {
  name: string;
  type: AccountType;
  initialBalance: number;
  notes?: string;
}

export interface UpdateAccountInput {
  id: number;
  name?: string;
  type?: AccountType;
  notes?: string | null;
  balance?: number;
}

export const accountsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listAccounts: builder.query<Account[], { status?: "active" | "frozen" } | void>({
      query: (params) => ({ url: "/accounts", params: params ?? undefined }),
      transformResponse: (response: { data: Account[] }) => response.data,
      providesTags: (result) =>
        result
          ? [...result.map((a) => ({ type: "Account" as const, id: a.id })), { type: "Account" as const, id: "LIST" }]
          : [{ type: "Account" as const, id: "LIST" }],
    }),
    createAccount: builder.mutation<Account, CreateAccountInput>({
      query: (body) => ({ url: "/accounts", method: "POST", body }),
      invalidatesTags: [{ type: "Account", id: "LIST" }],
    }),
    updateAccount: builder.mutation<Account, UpdateAccountInput>({
      query: ({ id, ...body }) => ({ url: `/accounts/${id}`, method: "PATCH", body }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Account", id },
        { type: "Account", id: "LIST" },
        "Dashboard",
        "Statistics",
      ],
    }),
    deleteAccount: builder.mutation<void, number>({
      query: (id) => ({ url: `/accounts/${id}`, method: "DELETE" }),
      invalidatesTags: [
        "Recurring",
        { type: "Account", id: "LIST" },
        "Transaction",
        "Dashboard",
        "Statistics",
      ],
    }),
    setDefaultAccount: builder.mutation<void, number | null>({
      query: (accountId) => ({ url: "/accounts/default", method: "PUT", body: { accountId } }),
      invalidatesTags: [{ type: "Account", id: "LIST" }],
    }),
    freezeAccount: builder.mutation<Account, number>({
      query: (id) => ({ url: `/accounts/${id}/freeze`, method: "POST" }),
      invalidatesTags: [{ type: "Account", id: "LIST" }, "Dashboard"],
    }),
    unfreezeAccount: builder.mutation<Account, { id: number; targetAccountId: number }>({
      query: ({ id, targetAccountId }) => ({
        url: `/accounts/${id}/unfreeze`,
        method: "POST",
        body: { targetAccountId },
      }),
      invalidatesTags: [
        { type: "Account", id: "LIST" },
        "Transaction",
        "Dashboard",
        "Statistics",
      ],
    }),
  }),
});

export const {
  useListAccountsQuery,
  useCreateAccountMutation,
  useUpdateAccountMutation,
  useDeleteAccountMutation,
  useFreezeAccountMutation,
  useSetDefaultAccountMutation,
  useUnfreezeAccountMutation,
} = accountsApi;
