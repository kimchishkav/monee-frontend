import { baseApi } from "./baseApi";
import type { CategoryTotal, StatisticsSummary, TrendPoint } from "../types/models";

interface StatisticsFilters {
  month?: string;
  accountId?: number;
}

export const statisticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSummary: builder.query<StatisticsSummary, StatisticsFilters | void>({
      query: (params) => ({ url: "/statistics/summary", params: params ?? undefined }),
      transformResponse: (response: { data: StatisticsSummary }) => response.data,
      providesTags: ["Statistics"],
    }),
    getByCategory: builder.query<CategoryTotal[], StatisticsFilters & { type: "EXPENSE" | "INCOME" }>({
      query: (params) => ({ url: "/statistics/by-category", params }),
      transformResponse: (response: { data: CategoryTotal[] }) => response.data,
      providesTags: ["Statistics"],
    }),
    getTrend: builder.query<TrendPoint[], (StatisticsFilters & { months?: number }) | void>({
      query: (params) => ({ url: "/statistics/trend", params: params ?? undefined }),
      transformResponse: (response: { data: TrendPoint[] }) => response.data,
      providesTags: ["Statistics"],
    }),
  }),
});

export const { useGetSummaryQuery, useGetByCategoryQuery, useGetTrendQuery } = statisticsApi;
