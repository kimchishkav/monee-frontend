import { baseApi } from "./baseApi";

export interface ShoppingItem {
  id: number;
  title: string;
  amount: number;
  quantity: number;
  store: string | null;
  accountId: number | null;
  boughtAt: string | null;
}

export interface ShoppingInput {
  title: string;
  amount: number;
  quantity: number;
  store: string | null;
}

export const shoppingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listShopping: builder.query<ShoppingItem[], void>({
      query: () => "/shopping",
      transformResponse: (response: { data: ShoppingItem[] }) => response.data,
      // Deleting an operation invalidates "Statistics" and returns the item to the list.
      providesTags: ["Shopping", "Statistics"],
    }),
    addShopping: builder.mutation<void, ShoppingInput>({
      query: (body) => ({ url: "/shopping", method: "POST", body }),
      invalidatesTags: ["Shopping"],
    }),
    updateShopping: builder.mutation<void, ShoppingInput & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/shopping/${id}`, method: "PATCH", body }),
      // Editing a bought item also changes its expense and the account balance.
      invalidatesTags: ["Shopping", "Account", "Transaction", "Dashboard", "Statistics"],
    }),
    deleteShopping: builder.mutation<void, { id: number; withExpense: boolean }>({
      query: ({ id, withExpense }) => ({ url: `/shopping/${id}`, method: "DELETE", params: { withExpense } }),
      invalidatesTags: ["Shopping", "Account", "Transaction", "Dashboard", "Statistics"],
    }),
    buyShopping: builder.mutation<void, { id: number; amount: number; accountId: number; category: string }>({
      query: ({ id, ...body }) => ({ url: `/shopping/${id}/buy`, method: "POST", body }),
      invalidatesTags: ["Shopping", "Account", "Transaction", "Dashboard", "Statistics"],
    }),
  }),
});

export const {
  useListShoppingQuery,
  useAddShoppingMutation,
  useUpdateShoppingMutation,
  useDeleteShoppingMutation,
  useBuyShoppingMutation,
} = shoppingApi;
