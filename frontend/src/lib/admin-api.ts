import { API_URL, Product } from "./site";

const TOKEN_KEY = "isi-admin-token";

export type AdminProduct = Product & {
  price: string | null;
  current_stock: number;
  low_stock_alert: number;
  is_active: boolean;
};

export class UnauthorizedError extends Error {}

// ---------- Token (entry pass) storage in this browser ----------
export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // storage blocked: login lasts only for this page
  }
}

export function logout() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

async function readError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.detail === "string") return data.detail;
  } catch {
    // not JSON
  }
  return `Something went wrong (error ${res.status})`;
}

// ---------- Login ----------
export async function login(username: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error(await readError(res));
  const data: { access_token: string; username: string; full_name: string | null } = await res.json();
  saveToken(data.access_token);
  return data;
}

// ---------- Any owner-only request ----------
export async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  if (res.status === 401) {
    logout();
    throw new UnauthorizedError(await readError(res));
  }
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}