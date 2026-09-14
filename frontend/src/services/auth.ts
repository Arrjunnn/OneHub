import { api } from "./api";
import type {
  LoginResponse,
  RegisterRequest,
  User,
} from "../types/auth";

export async function registerUser(
  data: RegisterRequest,
): Promise<User> {
  const response = await api.post<User>(
    "/auth/register/",
    data,
  );

  return response.data;
}

export async function loginUser(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>(
    "/auth/login/",
    {
      email,
      password,
    },
  );

  return response.data;
}

export async function getCurrentUser(): Promise<User> {
  const response = await api.get<User>("/auth/me/");

  return response.data;
}

export async function refreshAccessToken(
  refresh: string,
): Promise<{ access: string }> {
  const response = await api.post<{ access: string }>(
    "/auth/refresh/",
    {
      refresh,
    },
  );

  return response.data;
}