import type { FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import type { SerializedError } from "@reduxjs/toolkit";

export function getErrorMessage(error: FetchBaseQueryError | SerializedError | undefined): string {
  if (!error) return "Что-то пошло не так";

  if ("status" in error) {
    const data = error.data as { error?: { message?: string } } | undefined;
    if (data?.error?.message) return data.error.message;
    if (error.status === "FETCH_ERROR") return "Не удалось подключиться к серверу";
    return `Ошибка запроса (${error.status})`;
  }

  return error.message ?? "Что-то пошло не так";
}
