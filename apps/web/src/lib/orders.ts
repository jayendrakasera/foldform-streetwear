import type { AuthSession } from "./auth";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export interface CheckoutItem {
  productId: string;
  name: string;
  color: string;
  size: string;
  image: string;
  price: number;
  quantity: number;
}

export interface DeliveryAddressInput {
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CreatedOrder {
  id: string;
  orderNumber: string;
  status: "AWAITING_PAYMENT" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "RETURNED" | string;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | string;
  subtotal: number;
  shippingFee: number;
  total: number;
  createdAt: string;
  deliveryAddress: {
    recipientName: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: Array<{
    productId: string;
    productName: string;
    productSlug: string;
    color: string;
    size: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
}

async function request<T>(path: string, session: AuthSession, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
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
    if (response.status === 401) throw new Error("Your session has expired. Please sign in again.");
    throw new Error(payload.detail ?? payload.message ?? payload.title ?? "The request could not be completed.");
  }
  return payload as T;
}

export function createOrder(
  session: AuthSession,
  items: CheckoutItem[],
  address: DeliveryAddressInput
): Promise<CreatedOrder> {
  return request<CreatedOrder>("/api/v1/orders", session, {
    method: "POST",
    body: JSON.stringify({
      items: items.map(item => ({ productId: item.productId, size: item.size, quantity: item.quantity })),
      ...address,
      addressLine2: address.addressLine2.trim() || null,
    }),
  });
}

export function getMyOrders(session: AuthSession): Promise<CreatedOrder[]> {
  return request<CreatedOrder[]>("/api/v1/orders", session, { method: "GET" });
}
