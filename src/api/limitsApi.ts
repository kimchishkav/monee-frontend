import { baseApi } from "./baseApi";

export interface CategoryLimit {
  id: number;
  category: string;
  amount: number;
  spent: number;
}

export const limitsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listLimits: builder.query<CategoryLimit[], void>({
      query: () => "/limits",
      transformResponse: (response: { data: CategoryLimit[] }) => response.data,
      // Everything that changes spending already invalidates "Statistics".
      providesTags: ["Limits", "Statistics"],
    }),
    saveLimit: builder.mutation<void, { category: string; amount: number }>({
      query: (body) => ({ url: "/limits", method: "PUT", body }),
      invalidatesTags: ["Limits"],
    }),
    deleteLimit: builder.mutation<void, number>({
      query: (id) => ({ url: `/limits/${id}`, method: "DELETE" }),
      invalidatesTags: ["Limits"],
    }),
  }),
});

export const { useListLimitsQuery, useSaveLimitMutation, useDeleteLimitMutation } = limitsApi;
