import {
  BadgeIndianRupee,
  CalendarClock,
  Check,
  Filter,
  Loader2,
  LogOut,
  MessageSquareText,
  Pencil,
  Plus,
  ReceiptText,
  RefreshCw,
  Save,
  Search,
  TrendingUp,
  WalletCards,
  X
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createExpense, getExpenses, login, parseMessage, signup, updateExpense } from "./api";
import type { ExpenseDraft, ExpenseRecord, Session, SignupPayload } from "./types";
import {
  currentMonthKey,
  expenseKey,
  formatCurrency,
  formatDate,
  fromDateTimeLocal,
  monthKey,
  parseAmount,
  toDateTimeLocal
} from "./utils";

const SESSION_KEY = "spend-tracker-session";
const DEFAULT_CURRENCIES = ["inr", "usd", "eur", "gbp"];

type AuthMode = "login" | "signup";
type SortMode = "newest" | "highest" | "merchant";

export default function App() {
  const [session, setSession] = useState<Session | null>(() => loadStoredSession());
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [currencyFilter, setCurrencyFilter] = useState("all");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadExpenses = useCallback(async () => {
    if (!session) {
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const rows = await getExpenses(session.username, session.accessToken);
      setExpenses(sortExpenses(rows));
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void loadExpenses();
  }, [loadExpenses]);

  const currencies = useMemo(() => {
    const known = new Set(DEFAULT_CURRENCIES);
    expenses.forEach((expense) => {
      if (expense.currency) {
        known.add(expense.currency.toLowerCase());
      }
    });
    return Array.from(known).sort();
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = expenses.filter((expense) => {
      const matchesSearch =
        !term ||
        [expense.merchant, expense.amount, expense.currency, expense.created_at]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));

      const matchesCurrency =
        currencyFilter === "all" || (expense.currency ?? "inr").toLowerCase() === currencyFilter;

      return matchesSearch && matchesCurrency;
    });

    return sortFilteredExpenses(filtered, sortMode);
  }, [currencyFilter, expenses, query, sortMode]);

  const stats = useMemo(() => buildStats(expenses), [expenses]);
  const merchantBreakdown = useMemo(() => buildMerchantBreakdown(filteredExpenses), [filteredExpenses]);

  async function handleLogin(username: string, password: string) {
    setIsBusy(true);
    setError("");
    try {
      const tokens = await login(username.trim(), password);
      const nextSession = {
        username: username.trim(),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken
      };
      storeSession(nextSession);
      setSession(nextSession);
      setNotice("Signed in successfully.");
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setIsBusy(false);
    }
  }

  async function handleSignup(payload: SignupPayload) {
    setIsBusy(true);
    setError("");
    try {
      await signup(payload);
      const tokens = await login(payload.username.trim(), payload.password);
      const nextSession = {
        username: payload.username.trim(),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken
      };
      storeSession(nextSession);
      setSession(nextSession);
      setNotice("Account created and signed in.");
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setIsBusy(false);
    }
  }

  async function handleCreateExpense(draft: ExpenseDraft) {
    if (!session) {
      return;
    }

    setError("");
    const saved = await createExpense(
      {
        user_id: session.username,
        merchant: draft.merchant.trim(),
        amount: draft.amount.trim(),
        currency: draft.currency,
        created_at: fromDateTimeLocal(draft.createdAt)
      },
      session.accessToken
    );
    setExpenses((current) => sortExpenses(upsertExpense(current, saved)));
    setNotice("Expense saved.");
  }

  async function handleImportMessage(message: string) {
    if (!session) {
      return;
    }

    setError("");
    const parsed = await parseMessage(session.username, message);
    const saved = await createExpense(
      {
        ...parsed,
        user_id: session.username
      },
      session.accessToken
    );
    setExpenses((current) => sortExpenses(upsertExpense(current, saved)));
    setNotice("Message imported as an expense.");
  }

  async function handleUpdateExpense(draft: ExpenseDraft, original: ExpenseRecord) {
    if (!session || !original.external_id) {
      return;
    }

    setError("");
    const updated = {
      ...original,
      user_id: session.username,
      merchant: draft.merchant.trim(),
      amount: draft.amount.trim(),
      currency: draft.currency,
      created_at: fromDateTimeLocal(draft.createdAt)
    };
    await updateExpense(updated, session.accessToken);
    setExpenses((current) => sortExpenses(upsertExpense(current, updated)));
    setEditingExpense(null);
    setNotice("Expense updated.");
  }

  function handleLogout() {
    clearStoredSession();
    setSession(null);
    setExpenses([]);
    setNotice("");
    setError("");
  }

  if (!session) {
    return (
      <AuthScreen
        isBusy={isBusy}
        error={error}
        onLogin={handleLogin}
        onSignup={handleSignup}
        onDismissError={() => setError("")}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Spend Tracker</p>
          <h1>Expenses for {session.username}</h1>
        </div>
        <div className="topbar-actions">
          <button className="icon-button" type="button" title="Refresh" aria-label="Refresh" onClick={loadExpenses}>
            {isLoading ? <Loader2 className="spin" size={19} /> : <RefreshCw size={19} />}
          </button>
          <button className="icon-button danger" type="button" title="Log out" aria-label="Log out" onClick={handleLogout}>
            <LogOut size={19} />
          </button>
        </div>
      </header>

      <main className="content">
        {error && (
          <StatusMessage tone="error" onClose={() => setError("")}>
            {error}
          </StatusMessage>
        )}
        {notice && (
          <StatusMessage tone="success" onClose={() => setNotice("")}>
            {notice}
          </StatusMessage>
        )}

        <SummaryBand stats={stats} />

        <section className="workspace-grid" aria-label="Expense tools">
          <QuickAddPanel currencies={currencies} onCreate={handleCreateExpense} onError={setError} />
          <SmsImportPanel onImport={handleImportMessage} onError={setError} />
          <InsightPanel rows={merchantBreakdown} currency={stats.primaryCurrency} />
        </section>

        <ExpenseLedger
          expenses={filteredExpenses}
          isLoading={isLoading}
          currencies={currencies}
          query={query}
          currencyFilter={currencyFilter}
          sortMode={sortMode}
          onQueryChange={setQuery}
          onCurrencyChange={setCurrencyFilter}
          onSortModeChange={setSortMode}
          onEdit={setEditingExpense}
        />
      </main>

      {editingExpense && (
        <EditExpenseModal
          expense={editingExpense}
          currencies={currencies}
          onClose={() => setEditingExpense(null)}
          onSave={handleUpdateExpense}
          onError={setError}
        />
      )}
    </div>
  );
}

function AuthScreen({
  isBusy,
  error,
  onLogin,
  onSignup,
  onDismissError
}: {
  isBusy: boolean;
  error: string;
  onLogin: (username: string, password: string) => Promise<void>;
  onSignup: (payload: SignupPayload) => Promise<void>;
  onDismissError: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [form, setForm] = useState({
    username: "",
    password: "",
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: ""
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.username.trim() || !form.password) {
      return;
    }

    if (mode === "login") {
      await onLogin(form.username, form.password);
      return;
    }

    await onSignup({
      username: form.username.trim(),
      password: form.password,
      first_name: form.firstName.trim(),
      last_name: form.lastName.trim(),
      email: form.email.trim(),
      phone_number: form.phoneNumber ? Number(form.phoneNumber) : undefined
    });
  }

  return (
    <main className="auth-shell">
      <section className="auth-panel" aria-label="Authentication">
        <div className="auth-copy">
          <p className="eyebrow">Spend Tracker</p>
          <h1>Track every swipe, transfer, and SMS expense.</h1>
          <p>Sign in to see your ledger, add expenses manually, or import bank messages into the expense service.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="segmented" aria-label="Authentication mode">
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                onDismissError();
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={mode === "signup" ? "active" : ""}
              onClick={() => {
                setMode("signup");
                onDismissError();
              }}
            >
              Sign up
            </button>
          </div>

          {error && (
            <div className="inline-error" role="alert">
              {error}
            </div>
          )}

          <label>
            Username
            <input
              value={form.username}
              autoComplete="username"
              onChange={(event) => setForm({ ...form, username: event.target.value })}
              required
            />
          </label>

          <label>
            Password
            <input
              value={form.password}
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />
          </label>

          {mode === "signup" && (
            <>
              <div className="field-row">
                <label>
                  First name
                  <input
                    value={form.firstName}
                    onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                    required
                  />
                </label>
                <label>
                  Last name
                  <input
                    value={form.lastName}
                    onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                    required
                  />
                </label>
              </div>
              <label>
                Email
                <input
                  value={form.email}
                  type="email"
                  autoComplete="email"
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  required
                />
              </label>
              <label>
                Phone
                <input
                  value={form.phoneNumber}
                  type="tel"
                  inputMode="numeric"
                  onChange={(event) => setForm({ ...form, phoneNumber: event.target.value.replace(/\D/g, "") })}
                />
              </label>
            </>
          )}

          <button className="primary-button" type="submit" disabled={isBusy}>
            {isBusy ? <Loader2 className="spin" size={18} /> : <Check size={18} />}
            {mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
      </section>
    </main>
  );
}

function SummaryBand({ stats }: { stats: ReturnType<typeof buildStats> }) {
  const items = [
    {
      label: "Total spend",
      value: formatCurrency(stats.total, stats.primaryCurrency),
      icon: BadgeIndianRupee
    },
    {
      label: "This month",
      value: formatCurrency(stats.monthTotal, stats.primaryCurrency),
      icon: CalendarClock
    },
    {
      label: "Transactions",
      value: String(stats.count),
      icon: ReceiptText
    },
    {
      label: "Average",
      value: formatCurrency(stats.average, stats.primaryCurrency),
      icon: TrendingUp
    }
  ];

  return (
    <section className="summary-band" aria-label="Spend summary">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div className="summary-item" key={item.label}>
            <span className="summary-icon">
              <Icon size={20} />
            </span>
            <div>
              <p>{item.label}</p>
              <strong>{item.value}</strong>
            </div>
          </div>
        );
      })}
    </section>
  );
}

function QuickAddPanel({
  currencies,
  onCreate,
  onError
}: {
  currencies: string[];
  onCreate: (draft: ExpenseDraft) => Promise<void>;
  onError: (message: string) => void;
}) {
  const [draft, setDraft] = useState<ExpenseDraft>({
    merchant: "",
    amount: "",
    currency: "inr",
    createdAt: toDateTimeLocal()
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.merchant.trim() || parseAmount(draft.amount) <= 0) {
      onError("Add a merchant and an amount greater than zero.");
      return;
    }

    setSaving(true);
    try {
      await onCreate(draft);
      setDraft({
        merchant: "",
        amount: "",
        currency: draft.currency,
        createdAt: toDateTimeLocal()
      });
    } catch (caught) {
      onError(getErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="tool-panel" aria-label="Add expense">
      <div className="panel-heading">
        <WalletCards size={20} />
        <h2>Add expense</h2>
      </div>
      <form className="stacked-form" onSubmit={handleSubmit}>
        <label>
          Merchant
          <input
            value={draft.merchant}
            placeholder="Coffee, metro, groceries"
            onChange={(event) => setDraft({ ...draft, merchant: event.target.value })}
            required
          />
        </label>
        <div className="field-row">
          <label>
            Amount
            <input
              value={draft.amount}
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              onChange={(event) => setDraft({ ...draft, amount: event.target.value })}
              required
            />
          </label>
          <label>
            Currency
            <select
              value={draft.currency}
              onChange={(event) => setDraft({ ...draft, currency: event.target.value })}
            >
              {currencies.map((currency) => (
                <option key={currency} value={currency}>
                  {currency.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Date
          <input
            value={draft.createdAt}
            type="datetime-local"
            onChange={(event) => setDraft({ ...draft, createdAt: event.target.value })}
          />
        </label>
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? <Loader2 className="spin" size={18} /> : <Plus size={18} />}
          Save expense
        </button>
      </form>
    </section>
  );
}

function SmsImportPanel({
  onImport,
  onError
}: {
  onImport: (message: string) => Promise<void>;
  onError: (message: string) => void;
}) {
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) {
      onError("Paste a bank transaction message first.");
      return;
    }

    setSaving(true);
    try {
      await onImport(message);
      setMessage("");
    } catch (caught) {
      onError(getErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="tool-panel" aria-label="Import bank message">
      <div className="panel-heading">
        <MessageSquareText size={20} />
        <h2>Import SMS</h2>
      </div>
      <form className="stacked-form" onSubmit={handleSubmit}>
        <label>
          Bank message
          <textarea
            value={message}
            placeholder="INR 549 spent at FreshMart on your debit card."
            onChange={(event) => setMessage(event.target.value)}
            rows={7}
          />
        </label>
        <button className="secondary-button" type="submit" disabled={saving}>
          {saving ? <Loader2 className="spin" size={18} /> : <MessageSquareText size={18} />}
          Import message
        </button>
      </form>
    </section>
  );
}

function InsightPanel({ rows, currency }: { rows: MerchantBreakdown[]; currency: string }) {
  const max = Math.max(...rows.map((row) => row.total), 1);

  return (
    <section className="tool-panel insights-panel" aria-label="Merchant insight">
      <div className="panel-heading">
        <TrendingUp size={20} />
        <h2>Top merchants</h2>
      </div>
      {rows.length === 0 ? (
        <div className="empty-panel">No spend data yet.</div>
      ) : (
        <div className="merchant-list">
          {rows.map((row) => (
            <div className="merchant-row" key={row.name}>
              <div className="merchant-line">
                <span>{row.name}</span>
                <strong>{formatCurrency(row.total, currency)}</strong>
              </div>
              <div className="bar-track" aria-hidden="true">
                <span style={{ width: `${Math.max((row.total / max) * 100, 8)}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function ExpenseLedger({
  expenses,
  isLoading,
  currencies,
  query,
  currencyFilter,
  sortMode,
  onQueryChange,
  onCurrencyChange,
  onSortModeChange,
  onEdit
}: {
  expenses: ExpenseRecord[];
  isLoading: boolean;
  currencies: string[];
  query: string;
  currencyFilter: string;
  sortMode: SortMode;
  onQueryChange: (query: string) => void;
  onCurrencyChange: (currency: string) => void;
  onSortModeChange: (mode: SortMode) => void;
  onEdit: (expense: ExpenseRecord) => void;
}) {
  return (
    <section className="ledger-panel" aria-label="Expense ledger">
      <div className="ledger-heading">
        <div>
          <p className="eyebrow">Ledger</p>
          <h2>{expenses.length} transactions</h2>
        </div>
        <div className="filter-bar">
          <label className="search-box">
            <Search size={17} />
            <input
              value={query}
              placeholder="Search merchant or amount"
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </label>
          <label className="select-box">
            <Filter size={17} />
            <select value={currencyFilter} onChange={(event) => onCurrencyChange(event.target.value)}>
              <option value="all">All</option>
              {currencies.map((currency) => (
                <option key={currency} value={currency}>
                  {currency.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <select
            className="plain-select"
            value={sortMode}
            aria-label="Sort transactions"
            onChange={(event) => onSortModeChange(event.target.value as SortMode)}
          >
            <option value="newest">Newest</option>
            <option value="highest">Highest</option>
            <option value="merchant">Merchant</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-state">
          <Loader2 className="spin" size={22} />
          Loading expenses
        </div>
      ) : expenses.length === 0 ? (
        <div className="empty-ledger">No matching transactions.</div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Merchant</th>
                  <th>Date</th>
                  <th>Currency</th>
                  <th className="amount-column">Amount</th>
                  <th className="action-column">Edit</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense, index) => (
                  <tr key={expenseKey(expense, index)}>
                    <td>
                      <div className="merchant-cell">
                        <strong>{expense.merchant || "Unknown merchant"}</strong>
                        <span>{expense.external_id || "Manual entry"}</span>
                      </div>
                    </td>
                    <td>{formatDate(expense.created_at)}</td>
                    <td>{(expense.currency || "inr").toUpperCase()}</td>
                    <td className="amount-column">{formatCurrency(parseAmount(expense.amount), expense.currency)}</td>
                    <td className="action-column">
                      <button
                        className="icon-button compact"
                        type="button"
                        title="Edit expense"
                        aria-label="Edit expense"
                        onClick={() => onEdit(expense)}
                      >
                        <Pencil size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mobile-ledger">
            {expenses.map((expense, index) => (
              <article className="expense-card" key={expenseKey(expense, index)}>
                <div>
                  <strong>{expense.merchant || "Unknown merchant"}</strong>
                  <span>{formatDate(expense.created_at)}</span>
                </div>
                <div className="expense-card-actions">
                  <b>{formatCurrency(parseAmount(expense.amount), expense.currency)}</b>
                  <button
                    className="icon-button compact"
                    type="button"
                    title="Edit expense"
                    aria-label="Edit expense"
                    onClick={() => onEdit(expense)}
                  >
                    <Pencil size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function EditExpenseModal({
  expense,
  currencies,
  onClose,
  onSave,
  onError
}: {
  expense: ExpenseRecord;
  currencies: string[];
  onClose: () => void;
  onSave: (draft: ExpenseDraft, original: ExpenseRecord) => Promise<void>;
  onError: (message: string) => void;
}) {
  const [draft, setDraft] = useState<ExpenseDraft>({
    merchant: expense.merchant ?? "",
    amount: expense.amount ?? "",
    currency: expense.currency ?? "inr",
    createdAt: toDateTimeLocal(expense.created_at)
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.merchant.trim() || parseAmount(draft.amount) <= 0) {
      onError("Add a merchant and an amount greater than zero.");
      return;
    }

    setSaving(true);
    try {
      await onSave(draft, expense);
    } catch (caught) {
      onError(getErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-panel" role="dialog" aria-modal="true" aria-label="Edit expense">
        <div className="modal-heading">
          <h2>Edit expense</h2>
          <button className="icon-button compact" type="button" title="Close" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form className="stacked-form" onSubmit={handleSubmit}>
          <label>
            Merchant
            <input value={draft.merchant} onChange={(event) => setDraft({ ...draft, merchant: event.target.value })} />
          </label>
          <div className="field-row">
            <label>
              Amount
              <input
                value={draft.amount}
                type="number"
                step="0.01"
                min="0"
                onChange={(event) => setDraft({ ...draft, amount: event.target.value })}
              />
            </label>
            <label>
              Currency
              <select value={draft.currency} onChange={(event) => setDraft({ ...draft, currency: event.target.value })}>
                {currencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Date
            <input
              value={draft.createdAt}
              type="datetime-local"
              onChange={(event) => setDraft({ ...draft, createdAt: event.target.value })}
            />
          </label>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? <Loader2 className="spin" size={18} /> : <Save size={18} />}
            Save changes
          </button>
        </form>
      </section>
    </div>
  );
}

function StatusMessage({
  children,
  tone,
  onClose
}: {
  children: string;
  tone: "success" | "error";
  onClose: () => void;
}) {
  return (
    <div className={`status-message ${tone}`} role={tone === "error" ? "alert" : "status"}>
      <span>{children}</span>
      <button className="icon-button compact" type="button" title="Dismiss" aria-label="Dismiss" onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
}

type MerchantBreakdown = {
  name: string;
  total: number;
};

function buildStats(expenses: ExpenseRecord[]) {
  const primaryCurrency = expenses[0]?.currency || "inr";
  const total = expenses.reduce((sum, expense) => sum + parseAmount(expense.amount), 0);
  const month = currentMonthKey();
  const monthTotal = expenses
    .filter((expense) => monthKey(expense.created_at) === month)
    .reduce((sum, expense) => sum + parseAmount(expense.amount), 0);

  return {
    total,
    monthTotal,
    count: expenses.length,
    average: expenses.length ? total / expenses.length : 0,
    primaryCurrency
  };
}

function buildMerchantBreakdown(expenses: ExpenseRecord[]) {
  const totals = new Map<string, number>();
  expenses.forEach((expense) => {
    const merchant = (expense.merchant || "Unknown merchant").trim();
    totals.set(merchant, (totals.get(merchant) ?? 0) + parseAmount(expense.amount));
  });

  return Array.from(totals.entries())
    .map(([name, total]) => ({ name, total }))
    .sort((left, right) => right.total - left.total)
    .slice(0, 5);
}

function sortExpenses(expenses: ExpenseRecord[]) {
  return [...expenses].sort((left, right) => dateValue(right.created_at) - dateValue(left.created_at));
}

function sortFilteredExpenses(expenses: ExpenseRecord[], sortMode: SortMode) {
  const sorted = [...expenses];
  if (sortMode === "highest") {
    return sorted.sort((left, right) => parseAmount(right.amount) - parseAmount(left.amount));
  }
  if (sortMode === "merchant") {
    return sorted.sort((left, right) => (left.merchant || "").localeCompare(right.merchant || ""));
  }
  return sortExpenses(sorted);
}

function upsertExpense(expenses: ExpenseRecord[], next: ExpenseRecord) {
  if (!next.external_id) {
    return [next, ...expenses];
  }

  const found = expenses.some((expense) => expense.external_id === next.external_id);
  if (!found) {
    return [next, ...expenses];
  }

  return expenses.map((expense) => (expense.external_id === next.external_id ? next : expense));
}

function dateValue(value?: string) {
  const date = value ? new Date(value) : new Date(0);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function loadStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    clearStoredSession();
    return null;
  }
}

function storeSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearStoredSession() {
  localStorage.removeItem(SESSION_KEY);
}

function getErrorMessage(caught: unknown) {
  if (caught instanceof Error) {
    return caught.message;
  }
  return "Something went wrong.";
}
