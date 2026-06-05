import type { ExpenseRecord, SignupPayload } from "./types";

const AUTH_API_URL = cleanBase(import.meta.env.VITE_AUTH_API_URL, "http://localhost:8080");
const EXPENSE_API_URL = cleanBase(import.meta.env.VITE_EXPENSE_API_URL, "http://localhost:9820");
const DS_API_URL = cleanBase(import.meta.env.VITE_DS_API_URL, "http://localhost:8000");

type RequestOptions = RequestInit & {
  token?: string;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function signup(payload: SignupPayload) {
  await request<string>(`${AUTH_API_URL}/api/v1/auth/signup`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function login(username: string, password: string) {
  const response = await request<Record<string, string>>(`${AUTH_API_URL}/api/v1/auth/login`, {
    method: "POST",
    body: JSON.stringify({ username, password })
  });

  return {
    accessToken: response.access_token ?? response.accessToken ?? "",
    refreshToken: response.token ?? ""
  };
}

export async function getExpenses(userId: string, token?: string) {
  const rows = await request<unknown[]>(`${EXPENSE_API_URL}/expense/v1/?user_id=${encodeURIComponent(userId)}`, {
    token
  });

  return rows.map(normalizeExpense);
}

export async function createExpense(expense: ExpenseRecord, token?: string) {
  const saved = await request<unknown>(`${EXPENSE_API_URL}/expense/v1/`, {
    method: "POST",
    body: JSON.stringify(toSnakeExpense(expense)),
    token
  });

  return normalizeExpense(saved);
}

export async function updateExpense(expense: ExpenseRecord, token?: string) {
  await request<void>(`${EXPENSE_API_URL}/expense/v1/`, {
    method: "PUT",
    body: JSON.stringify(toSnakeExpense(expense)),
    token
  });
}

export async function parseMessage(userId: string, message: string) {
  const parsed = await request<unknown>(`${DS_API_URL}/v1/ds/message`, {
    method: "POST",
    body: JSON.stringify({ user_id: userId, message })
  });

  return normalizeExpense(parsed);
}

async function request<T>(url: string, options: RequestOptions = {}) {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (!response.ok) {
    throw new ApiError(await readError(response), response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as T;
  }
}

async function readError(response: Response) {
  const text = await response.text();
  if (!text) {
    return `Request failed with ${response.status}`;
  }

  try {
    const json = JSON.parse(text) as Record<string, string>;
    return json.error ?? json.reason ?? json.message ?? text;
  } catch {
    return text;
  }
}

function normalizeExpense(raw: unknown): ExpenseRecord {
  const row = (raw ?? {}) as Record<string, string | undefined>;
  return {
    external_id: row.external_id ?? row.externalId,
    amount: row.amount,
    user_id: row.user_id ?? row.userId,
    merchant: row.merchant,
    currency: row.currency,
    created_at: row.created_at ?? row.createdAt
  };
}

function toSnakeExpense(expense: ExpenseRecord) {
  return {
    external_id: expense.external_id,
    amount: expense.amount,
    user_id: expense.user_id,
    merchant: expense.merchant,
    currency: expense.currency,
    created_at: expense.created_at
  };
}

function cleanBase(value: string | undefined, fallback: string) {
  return (value || fallback).replace(/\/+$/, "");
}
