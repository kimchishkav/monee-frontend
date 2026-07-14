import { baseApi } from "./baseApi";
import { userUpdated } from "../features/auth/authSlice";
import type { User } from "../types/models";
import type { Currency } from "../constants/currencies";

export interface UpdateProfileInput {
  name?: string;
  currency?: Currency;
  monthlySpendingLimit?: number | null;
  theme?: "light" | "dark";
}

export const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<User, void>({
      query: () => "/profile",
      transformResponse: (response: { data: User }) => response.data,
      providesTags: ["Profile"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(userUpdated(data));
        } catch {
          // ignore; error state handled by the query itself
        }
      },
    }),
    updateProfile: builder.mutation<User, UpdateProfileInput>({
      query: (body) => ({ url: "/profile", method: "PATCH", body }),
      transformResponse: (response: { data: User }) => response.data,
      invalidatesTags: ["Profile"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(userUpdated(data));
        } catch {
          // ignore; error state handled by the mutation itself
        }
      },
    }),
    uploadAvatar: builder.mutation<User, string>({
      query: (imageBase64) => ({ url: "/profile/avatar", method: "POST", body: { imageBase64 } }),
      transformResponse: (response: { data: User }) => response.data,
      invalidatesTags: ["Profile"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(userUpdated(data));
        } catch {
          // ignore; error state handled by the mutation itself
        }
      },
    }),
    deleteAvatar: builder.mutation<User, void>({
      query: () => ({ url: "/profile/avatar", method: "DELETE" }),
      transformResponse: (response: { data: User }) => response.data,
      invalidatesTags: ["Profile"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(userUpdated(data));
        } catch {
          // ignore; error state handled by the mutation itself
        }
      },
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUploadAvatarMutation,
  useDeleteAvatarMutation,
} = profileApi;
