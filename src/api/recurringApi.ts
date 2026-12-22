import { baseApi } from "./baseApi";

export type RecurringStatus = "paid" | "due" | "overdue" | "upcoming" | "completed";

export interface RecurringPayment {
  id: number;
  title: string;
  amount: number;
  category: string;
  accountId: number | null;
  dayOfMonth: number;
  totalPayments: number | null;
  paidBefore: number;
  paidCount: number;
  status: RecurringStatus;
  dueDate: string;
}

export interface RecurringFields {
  title: string;
  amount: number;
  category: string;
  accountId: number;
  dayOfMonth: number;
  totalPayments: number | null;
  paidBefore: number;
}

/** The user's calendar date (not UTC), as YYYY-MM-DD. */
export function localToday(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const recurringApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listRecurring: builder.query<RecurringPayment[], string>({
      query: (today) => ({ url: "/recurring", params: { today } }),
      transformResponse: (response: { data: RecurringPayment[] }) => response.data,
      providesTags: ["Recurring"],
    }),
    createRecurring: builder.mutation<void, RecurringFields & { startNextMonth: boolean }>({
      query: (body) => ({ url: "/recurring", method: "POST", body: { ...body, today: localToday() } }),
      invalidatesTags: ["Recurring"],
    }),
    updateRecurring: builder.mutation<void, RecurringFields & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/recurring/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Recurring"],
    }),
    deleteRecurring: builder.mutation<void, number>({
      query: (id) => ({ url: `/recurring/${id}`, method: "DELETE" }),
      invalidatesTags: ["Recurring"],
    }),
    payRecurring: builder.mutation<void, { id: number; amount: number; accountId: number }>({
      query: ({ id, ...body }) => ({
        url: `/recurring/${id}/pay`,
        method: "POST",
        body: { ...body, today: localToday() },
      }),
      invalidatesTags: ["Recurring", "Account", "Transaction", "Dashboard", "Statistics"],
    }),
  }),
});

export const {
  useListRecurringQuery,
  useCreateRecurringMutation,
  useUpdateRecurringMutation,
  useDeleteRecurringMutation,
  usePayRecurringMutation,
} = recurringApi;
