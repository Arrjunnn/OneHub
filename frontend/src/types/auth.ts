export type UserRole =
  | "customer"
  | "provider"
  | "admin"
  | "super_admin";

export interface CustomerProfile {
  id: number;
  address: string;
  city: string;
  date_of_birth: string | null;
  preferences: Record<string, unknown>;
}

export interface ProviderProfile {
  id: number;
  business_name: string;
  business_address: string;
  city: string;
  verification_status: "pending" | "approved" | "rejected";
  experience: number;
  description: string;
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  date_joined: string;
  roles: UserRole[];
  customer_profile: CustomerProfile | null;
  provider_profile: ProviderProfile | null;
}

export interface LoginResponse {
  access: string;
  refresh: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
  account_type?: "customer" | "provider";
  business_name?: string;
}