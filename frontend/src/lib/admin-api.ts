import { API_URL, Product } from "./site";

const TOKEN_KEY = "isi-admin-token";

// ---------- Types ----------
export type AdminProduct = Product & {
  price: string | null;
  current_stock: number;
  low_stock_alert: number;
  is_active: boolean;
};

export type EntryItem = {
  id: number;
  product_id: number | null;
  product_name: string | null;
  product_code: string | null;
  current_stock: number | null;
  raw_description: string;
  quantity: number;
  unit: string | null;
  rate: string | null;
  amount: string | null;
  match_confidence: string | null;
};

export type EntryCustomer = {
  name: string | null;
  phone: string | null;
  city: string | null;
  gstin: string | null;
};

export type Entry = {
  id: number;
  entry_type: "sale" | "stock_in";
  source: "photo" | "voice" | "text";
  status: "pending_review" | "confirmed" | "cancelled";
  bill_number: string | null;
  bill_date: string | null;
  payment_status: "paid" | "unpaid" | "partial" | null;
  amount_paid: string;
  total_amount: string | null;
  raw_text: string | null;
  notes: string | null;
  customer_id: number | null;
  customer: EntryCustomer | null;
  created_at: string;
  confirmed_at: string | null;
  cancelled_at: string | null;
  items: EntryItem[];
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
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) return data.detail[0].msg;
  } catch {
    // not JSON
  }
  return `Something went wrong (error ${res.status})`;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    logout();
    throw new UnauthorizedError(await readError(res));
  }
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}

function authHeader(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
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

// ---------- Any owner-only JSON request ----------
export async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeader(),
      ...(options.headers ?? {}),
    },
  });
  return handleResponse<T>(res);
}

// ---------- Owner-only file upload (bill photo / PDF) ----------
export async function adminUpload<T>(path: string, form: FormData): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: authHeader(), // no Content-Type: the browser sets it for file uploads
    body: form,
  });
  return handleResponse<T>(res);
}