export const INCOME_CATEGORIES = [
  "Стипендія",
  "Підробіток",
  "Від батьків",
  "Подарунок",
  "Інше",
] as const;
export const EXPENSE_CATEGORIES = [
  "Їжа",
  "Транспорт",
  "Житло",
  "Навчання",
  "Розваги",
  "Зв'язок",
  "Здоров'я",
  "Одяг",
  "Інше",
] as const;
export const ALL_CATEGORIES = Array.from(new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]));

export type Transaction = {
  id: string;
  user_id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
  created_at: string;
};

/** Positive amount = income, negative = expense. */
export function summarize(items: Pick<Transaction, "amount">[]) {
  let income = 0;
  let expenses = 0;
  for (const t of items) {
    const a = Number(t.amount);
    if (a >= 0) income += a;
    else expenses += -a;
  }
  return { income, expenses, balance: income - expenses };
}

export function monthRange(d = new Date()) {
  const y = d.getFullYear();
  const m = d.getMonth();
  const pad = (n: number) => String(n).padStart(2, "0");
  const last = new Date(y, m + 1, 0).getDate();
  return { from: `${y}-${pad(m + 1)}-01`, to: `${y}-${pad(m + 1)}-${pad(last)}` };
}

export type TxKind = "all" | "income" | "expense";
export const TX_KINDS: TxKind[] = ["all", "income", "expense"];

export function normalizeKind(v: unknown): TxKind {
  return v === "income" || v === "expense" ? v : "all";
}

/** Positive amount = income, negative = expense. */
export function matchesKind(amount: number | undefined, kind: TxKind) {
  if (kind === "all") return true;
  const a = Number(amount ?? 0);
  return kind === "income" ? a >= 0 : a < 0;
}

export function filterTransactions<
  T extends { category: string; description: string; amount?: number },
>(items: T[], search: string, category: string, kind: TxKind = "all") {
  const q = search.trim().toLowerCase();
  return items.filter(
    (t) =>
      (!category || t.category === category) &&
      matchesKind(t.amount, kind) &&
      (!q || t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)),
  );
}

const fmt = new Intl.NumberFormat("uk-UA", { style: "currency", currency: "UAH" });
export const formatMoney = (n: number) => fmt.format(n);
export const formatDate = (s: string) =>
  new Date(s + "T00:00:00").toLocaleDateString("uk-UA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
