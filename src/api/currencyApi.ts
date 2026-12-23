import { baseApi } from "./baseApi";
import type { ConverterCurrency } from "../constants/converterCurrencies";

export interface RatesResponse {
  base: ConverterCurrency;
  rates: Partial<Record<ConverterCurrency, number>>;
  updatedAt: string;
}

export const currencyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRates: builder.query<RatesResponse, ConverterCurrency>({
      query: (base) => ({ url: "/currency/rates", params: { base } }),
      transformResponse: (response: { data: RatesResponse }) => response.data,
      providesTags: ["Rates"],
    }),
  }),
});

export const { useGetRatesQuery } = currencyApi;
