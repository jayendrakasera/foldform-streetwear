export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: "CUSTOMER" | "ADMIN" | string;
}

export interface AuthSession {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: AuthUser;
}

export type AuthMode = "login" | "signup";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8080";
const SESSION_KEY = "foldform.auth.session";
const ISSUED_AT_KEY = "foldform.auth.issuedAt";

async function authRequest(path: string, body: Record<string, string>): Promise<AuthSession> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/v1/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the FOLD/FORM API. Check that Spring Boot is running.");
  }

  const payload = await response.json().catch(() => ({})) as {
    accessToken?: string;
    tokenType?: string;
    expiresIn?: number;
    user?: AuthUser;
    detail?: string;
    message?: string;
    title?: string;
  };

  if (!response.ok) {
    throw new Error(payload.detail ?? payload.message ?? payload.title ?? "Unable to authenticate. Check your details and try again.");
  }

  if (!payload.accessToken || !payload.user) {
    throw new Error("The API returned an incomplete sign-in response.");
  }

  return {
    accessToken: payload.accessToken,
    tokenType: "Bearer",
    expiresIn: payload.expiresIn ?? 3600,
    user: payload.user,
  };
}

export function registerAccount(fullName: string, email: string, password: string) {
  return authRequest("register", { fullName, email, password });
}

export function loginAccount(email: string, password: string) {
  return authRequest("login", { email, password });
}

export function saveAuthSession(session: AuthSession) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  sessionStorage.setItem(ISSUED_AT_KEY, String(Date.now()));
}

export function loadAuthSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    const issuedAt = Number(sessionStorage.getItem(ISSUED_AT_KEY));
    if (!raw || !Number.isFinite(issuedAt) || issuedAt <= 0) return null;

    const session = JSON.parse(raw) as AuthSession;
    if (!session.accessToken || !session.user?.id || !session.expiresIn) return null;
    if (Date.now() >= issuedAt + session.expiresIn * 1000) {
      clearAuthSession();
      return null;
    }
    return session;
  } catch {
    clearAuthSession();
    return null;
  }
}

export function clearAuthSession() {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(ISSUED_AT_KEY);
}
