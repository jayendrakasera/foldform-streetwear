import type { AuthSession } from "./auth";
import type { CreatedOrder } from "./orders";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export interface AdminDashboard {
  totalOrders: number;
  awaitingPayment: number;
  confirmed: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  customers: number;
  products: number;
  variants: number;
  lowStockVariants: number;
  stockOnHand: number;
  stockReserved: number;
  stockAvailable: number;
}

export interface InventoryRow {
  variantId: string;
  productId: string;
  productName: string;
  sku: string;
  size: string;
  color: string;
  quantityOnHand: number;
  quantityReserved: number;
  available: number;
  lowStock: boolean;
}

export interface AdminCustomer {
  id: string;
  fullName: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  color: string;
  imageUrl: string;
  active: boolean;
}

export interface AdminActivity {
  id: string;
  actor: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface InventoryMovement {
  id: string;
  sku: string;
  productName: string;
  size: string;
  movementType: string;
  quantityDelta: number;
  note: string;
  createdAt: string;
}

async function adminRequest<T>(path: string, session: AuthSession, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/v1/admin${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
        ...init?.headers,
      },
    });
  } catch {
    throw new Error("Cannot reach the FOLD/FORM API. Check that Spring Boot is running.");
  }

  const payload = await response.json().catch(() => ({})) as {
    detail?: string;
    message?: string;
    title?: string;
  };
  if (!response.ok) {
    if (response.status === 401) throw new Error("Your admin session expired. Sign in again.");
    if (response.status === 403) throw new Error("This account does not have administrator access.");
    throw new Error(payload.detail ?? payload.message ?? payload.title ?? "Admin request failed.");
  }
  return payload as T;
}

export const getAdminDashboard = (session: AuthSession) => adminRequest<AdminDashboard>("/dashboard", session);
export const getAdminOrders = (session: AuthSession) => adminRequest<CreatedOrder[]>("/orders", session);
export const getAdminInventory = (session: AuthSession) => adminRequest<InventoryRow[]>("/inventory", session);
export const getAdminCustomers = (session: AuthSession) => adminRequest<AdminCustomer[]>("/customers", session);
export const getAdminProducts = (session: AuthSession) => adminRequest<AdminProduct[]>("/products", session);
export const getAdminActivity = (session: AuthSession) => adminRequest<AdminActivity[]>("/activity", session);
export const getInventoryMovements = (session: AuthSession) => adminRequest<InventoryMovement[]>("/inventory/movements", session);

export function updateAdminOrderStatus(session: AuthSession, orderNumber: string, status: string, note: string) {
  return adminRequest<CreatedOrder>(`/orders/${encodeURIComponent(orderNumber)}/status`, session, {
    method: "PATCH",
    body: JSON.stringify({ status, note }),
  });
}

export function adjustAdminStock(session: AuthSession, variantId: string, quantityOnHand: number, note: string) {
  return adminRequest<InventoryRow>(`/inventory/${variantId}`, session, {
    method: "PATCH",
    body: JSON.stringify({ quantityOnHand, note }),
  });
}

export function updateAdminProduct(session: AuthSession, productId: string, price: number, active: boolean, note: string) {
  return adminRequest<AdminProduct>(`/products/${productId}`, session, {
    method: "PATCH",
    body: JSON.stringify({ price, active, note }),
  });
}

export interface AdminAccount {
  id: string;
  fullName: string;
  email: string;
  role: string;
  enabled: boolean;
  createdAt: string;
}

export const getAdminAccounts = (session: AuthSession) =>
  adminRequest<AdminAccount[]>("/admins", session);

export function createAdminAccount(session: AuthSession, fullName: string, email: string, password: string) {
  return adminRequest<AdminAccount>("/admins", session, {
    method: "POST",
    body: JSON.stringify({ fullName, email, password }),
  });
}

export function updateAdminProfile(session: AuthSession, id: string, fullName: string, email: string) {
  return adminRequest<AdminAccount>(`/admins/${id}`, session, {
    method: "PATCH",
    body: JSON.stringify({ fullName, email }),
  });
}

export function changeAdminPassword(session: AuthSession, id: string, newPassword: string) {
  return adminRequest<void>(`/admins/${id}/password`, session, {
    method: "PATCH",
    body: JSON.stringify({ newPassword }),
  });
}

export function setAdminEnabled(session: AuthSession, id: string, enabled: boolean) {
  return adminRequest<AdminAccount>(`/admins/${id}/enabled`, session, {
    method: "PATCH",
    body: JSON.stringify({ enabled }),
  });
}

export function removeAdminAccount(session: AuthSession, id: string) {
  return adminRequest<AdminAccount>(`/admins/${id}`, session, { method: "DELETE" });
}
