import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  ALL_CATEGORIES,
  filterTransactions,
  normalizeKind,
  type Transaction,
  type TxKind,
} from "@/lib/budget";
import { transactionsQuery } from "@/lib/transactions";
import { TransactionDialog } from "@/components/budget/TransactionDialog";
import { DeleteDialog } from "@/components/budget/DeleteDialog";
import { TransactionRow } from "@/components/budget/TransactionRow";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/budget/States";

type TxSearch = {
  q?: string | undefined;
  category?: string | undefined;
  kind?: string | undefined;
};

export const Route = createFileRoute("/_authenticated/transactions")({
  validateSearch: (s: Record<string, unknown>): TxSearch => ({
    q: typeof s["q"] === "string" ? (s["q"] as string) : undefined,
    category: typeof s["category"] === "string" ? (s["category"] as string) : undefined,
    kind: typeof s["kind"] === "string" ? (s["kind"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Транзакції — Особистий бюджет" },
      {
        name: "description",
        content:
          "Ваші доходи та витрати: пошук, фільтри, додавання, редагування й видалення транзакцій.",
      },
      { property: "og:title", content: "Транзакції — Особистий бюджет" },
      {
        property: "og:description",
        content: "Власні записи доходів і витрат із пошуком та фільтрами.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TransactionsPage,
});

const KIND_LABELS: Record<TxKind, string> = { all: "Усі", income: "Доходи", expense: "Витрати" };

function TransactionsPage() {
  const { q: search = "", category = "", kind: kindParam } = Route.useSearch();
  const kind = normalizeKind(kindParam);
  const navigate = Route.useNavigate();
  const query = useQuery(transactionsQuery());
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);

  const setSearch = (patch: TxSearch) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });

  const filtered = useMemo(
    () => filterTransactions(query.data ?? [], search, category, kind),
    [query.data, search, category, kind],
  );
  const openNew = () => {
    setEditing(null);
    setDialog(true);
  };
  const hasFilters = Boolean(search || category || kind !== "all");

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <h1 className="truncate text-2xl font-extrabold sm:text-3xl">Транзакції</h1>
        <Button onClick={openNew}>
          <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Додати запис</span>
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Пошук"
            placeholder="Пошук за описом або категорією"
            className="bg-card pl-9"
            value={search}
            onChange={(e) => setSearch({ q: e.target.value || undefined })}
          />
        </div>
        <Select
          value={category || "all"}
          onValueChange={(v) => setSearch({ category: v === "all" ? undefined : v })}
        >
          <SelectTrigger aria-label="Категорія" className="bg-card sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Усі категорії</SelectItem>
            {ALL_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={kind}
          onValueChange={(v) =>
            setSearch({ kind: v === "income" || v === "expense" ? v : undefined })
          }
          className="w-full justify-start gap-1 rounded-xl border bg-card p-1 sm:w-auto"
        >
          {(["all", "income", "expense"] as TxKind[]).map((k) => (
            <ToggleGroupItem
              key={k}
              value={k}
              aria-label={KIND_LABELS[k]}
              className="flex-1 rounded-lg px-3 text-sm sm:flex-none"
            >
              {KIND_LABELS[k]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <section className="rounded-2xl border bg-card">
        {query.isPending ? (
          <ListSkeleton />
        ) : query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : query.data.length === 0 ? (
          <EmptyState
            title="Ще немає записів"
            text="Почніть вести бюджет — додайте свій перший запис."
            action={
              <Button onClick={openNew}>
                <Plus className="h-4 w-4" /> Додати запис
              </Button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Нічого не знайдено"
            text="Під ці фільтри не підходить жоден запис. Спробуйте змінити пошук, категорію або тип запису."
            action={
              hasFilters ? (
                <Button
                  variant="outline"
                  onClick={() => setSearch({ q: undefined, category: undefined, kind: undefined })}
                >
                  Скинути фільтри
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y">
            {filtered.map((t) => (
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

      <TransactionDialog open={dialog} onOpenChange={setDialog} editing={editing} />
      <DeleteDialog tx={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}
