import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Plus, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney, monthRange, summarize, type Transaction } from "@/lib/budget";
import { transactionsQuery } from "@/lib/transactions";
import { TransactionDialog } from "@/components/budget/TransactionDialog";
import { DeleteDialog } from "@/components/budget/DeleteDialog";
import { TransactionRow } from "@/components/budget/TransactionRow";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/budget/States";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Огляд — Особистий бюджет" },
      {
        name: "description",
        content: "Місячний баланс, доходи, витрати та останні записи вашого особистого бюджету.",
      },
      { property: "og:title", content: "Огляд — Особистий бюджет" },
      {
        property: "og:description",
        content: "Місячний баланс студента та підсумки доходів і витрат.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const q = useQuery(transactionsQuery());
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);

  const { from, to } = monthRange();
  const month = useMemo(
    () => (q.data ?? []).filter((t) => t.date >= from && t.date <= to),
    [q.data, from, to],
  );
  const s = summarize(month);
  const byCategory = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of month) if (t.amount < 0) m.set(t.category, (m.get(t.category) ?? 0) - t.amount);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [month]);
  const monthName = new Date().toLocaleDateString("uk-UA", { month: "long", year: "numeric" });

  const openNew = () => {
    setEditing(null);
    setDialog(true);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0">
          <p className="text-sm capitalize text-muted-foreground">{monthName}</p>
          <h1 className="truncate text-2xl font-extrabold sm:text-3xl">Огляд бюджету</h1>
        </div>
        <Button onClick={openNew}>
          <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Додати запис</span>
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div
          className="rounded-xl p-4 text-primary-foreground shadow-md"
          style={{ backgroundImage: "var(--gradient-hero)" }}
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-90">
            <Wallet className="h-4 w-4" /> Баланс за місяць
          </div>
          {q.isPending ? (
            <Skeleton className="mt-3 h-9 w-40 bg-primary-foreground/20" />
          ) : (
            <p className="mt-1.5 text-2xl font-extrabold tabular-nums sm:text-3xl">
              {formatMoney(s.balance)}
            </p>
          )}
        </div>
        <SummaryCard
          label="Доходи"
          value={s.income}
          loading={q.isPending}
          icon={<TrendingUp className="h-4 w-4" />}
          tone="text-success bg-success/15"
        />
        <SummaryCard
          label="Витрати"
          value={s.expenses}
          loading={q.isPending}
          icon={<TrendingDown className="h-4 w-4" />}
          tone="text-destructive bg-destructive/10"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border bg-card lg:col-span-2">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-bold">Останні записи</h2>
            <Link
              to="/transactions"
              search={{}}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Усі
            </Link>
          </div>
          {q.isPending ? (
            <ListSkeleton rows={4} />
          ) : q.isError ? (
            <ErrorState onRetry={() => q.refetch()} />
          ) : q.data.length === 0 ? (
            <EmptyState
              title="Ще немає записів"
              text="Додайте перший дохід чи витрату, щоб побачити свій баланс."
              action={
                <Button onClick={openNew}>
                  <Plus className="h-4 w-4" /> Додати запис
                </Button>
              }
            />
          ) : (
            <ul className="divide-y">
              {q.data.slice(0, 6).map((t) => (
                <TransactionRow
                  key={t.id}
                  tx={t}
                  onEdit={(x) => {
                    setEditing(x);
                    setDialog(true);
                  }}
                  onDelete={setDeleting}
                />
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl border bg-card p-4">
          <h2 className="mb-4 font-bold">Витрати за категоріями</h2>
          {q.isPending ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-6" />
              ))}
            </div>
          ) : byCategory.length === 0 ? (
            <p className="text-sm text-muted-foreground">У цьому місяці витрат ще немає.</p>
          ) : (
            <ul className="space-y-3">
              {byCategory.map(([cat, sum]) => (
                <li key={cat}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{cat}</span>
                    <span className="font-semibold tabular-nums">{formatMoney(sum)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${Math.max(4, (sum / s.expenses) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <TransactionDialog open={dialog} onOpenChange={setDialog} editing={editing} />
      <DeleteDialog tx={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  loading,
  icon,
  tone,
}: {
  label: string;
  value: number;
  loading: boolean;
  icon: React.ReactNode;
  tone: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <span className={`flex h-6 w-6 items-center justify-center rounded-full ${tone}`}>
          {icon}
        </span>
        {label}
      </div>
      {loading ? (
        <Skeleton className="mt-2 h-8 w-32" />
      ) : (
        <p className="mt-1.5 text-2xl font-extrabold tabular-nums">{formatMoney(value)}</p>
      )}
    </div>
  );
}
