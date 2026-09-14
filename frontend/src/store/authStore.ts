import { create } from "zustand";

import {
  getCurrentUser,
  loginUser,
  refreshAccessToken,
} from "../services/auth";

import type { User } from "../types/auth";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;

  login: (
    email: string,
    password: string,
  ) => Promise<void>;

  loadUser: () => Promise<void>;

  logout: () => void;
}

const ACCESS_TOKEN_KEY = "onehub_access_token";
const REFRESH_TOKEN_KEY = "onehub_refresh_token";

export const useAuthStore = create<AuthState>((set) => ({
  user: null,

  accessToken:
    localStorage.getItem(ACCESS_TOKEN_KEY),

  refreshToken:
    localStorage.getItem(REFRESH_TOKEN_KEY),

  isAuthenticated: Boolean(
    localStorage.getItem(ACCESS_TOKEN_KEY),
  ),

  isLoading: false,

  isInitialized: false,

  login: async (email, password) => {
    set({
      isLoading: true,
    });

    try {
      const tokens = await loginUser(
        email,
        password,
      );

      localStorage.setItem(
        ACCESS_TOKEN_KEY,
        tokens.access,
      );

      localStorage.setItem(
        REFRESH_TOKEN_KEY,
        tokens.refresh,
      );

      set({
        accessToken: tokens.access,
        refreshToken: tokens.refresh,
        isAuthenticated: true,
      });

      const user = await getCurrentUser();

      set({
        user,
        isLoading: false,
        isInitialized: true,
      });
    } catch (error) {
      set({
        isLoading: false,
        isInitialized: true,
      });

      throw error;
    }
  },

  loadUser: async () => {
    const accessToken =
      localStorage.getItem(
        ACCESS_TOKEN_KEY,
      );

    if (!accessToken) {
      set({
        user: null,
        accessToken: null,
        refreshToken:
          localStorage.getItem(
            REFRESH_TOKEN_KEY,
          ),
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
      });

      return;
    }

    set({
      isLoading: true,
    });

    try {
      const user =
        await getCurrentUser();

      set({
        user,
        accessToken,
        refreshToken:
          localStorage.getItem(
            REFRESH_TOKEN_KEY,
          ),
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
      });
    } catch {
      const refreshToken =
        localStorage.getItem(
          REFRESH_TOKEN_KEY,
        );

      if (!refreshToken) {
        localStorage.removeItem(
          ACCESS_TOKEN_KEY,
        );

        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
          isInitialized: true,
        });

        return;
      }

      try {
        const response =
          await refreshAccessToken(
            refreshToken,
          );

        localStorage.setItem(
          ACCESS_TOKEN_KEY,
          response.access,
        );

        const user =
          await getCurrentUser();

        set({
          user,
          accessToken: response.access,
          refreshToken,
          isAuthenticated: true,
          isLoading: false,
          isInitialized: true,
        });
      } catch {
        localStorage.removeItem(
          ACCESS_TOKEN_KEY,
        );

        localStorage.removeItem(
          REFRESH_TOKEN_KEY,
        );

        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
          isInitialized: true,
        });
      }
    }
  },

  logout: () => {
    localStorage.removeItem(
      ACCESS_TOKEN_KEY,
    );

    localStorage.removeItem(
      REFRESH_TOKEN_KEY,
    );

    sessionStorage.clear();

    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isInitialized: true,
    });
  },
}));