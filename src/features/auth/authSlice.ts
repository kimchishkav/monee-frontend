import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../../types/models";

const STORAGE_KEY = "monee_auth";

interface StoredAuth {
  token: string;
  user: User;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
}

function loadStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAuth;
  } catch {
    return null;
  }
}

const stored = loadStoredAuth();

const initialState: AuthState = {
  token: stored?.token ?? null,
  user: stored?.user ?? null,
  isAuthenticated: Boolean(stored?.token),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    credentialsReceived(state, action: PayloadAction<{ token: string; user: User }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(action.payload));
    },
    userUpdated(state, action: PayloadAction<User>) {
      state.user = action.payload;
      if (state.token) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: state.token, user: action.payload }));
      }
    },
    loggedOut(state) {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem(STORAGE_KEY);
    },
  },
});

export const { credentialsReceived, userUpdated, loggedOut } = authSlice.actions;
export default authSlice.reducer;
