import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, type Transaction } from "@/lib/budget";
import { saveTransaction } from "@/lib/transactions";
import {
  transactionFormSchema,
  transactionFieldErrors,
  type TransactionErrors,
  type TxInput,
} from "@/lib/transaction-validation";
import { cn } from "@/lib/utils";

const today = () => new Date().toLocaleDateString("sv-SE");

export function TransactionDialog({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  editing?: Transaction | null;
}) {
  const qc = useQueryClient();
  const [kind, setKind] = useState<"expense" | "income">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(today());
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<TransactionErrors>({});

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    setErrors({});
    if (editing) {
      setKind(editing.amount < 0 ? "expense" : "income");
      setAmount(String(Math.abs(editing.amount)));
      setCategory(editing.category);
      setDate(editing.date);
      setDescription(editing.description);
    } else {
      setKind("expense");
      setAmount("");
      setCategory("");
      setDate(today());
      setDescription("");
    }
  }, [open, editing]);

  const categories = kind === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const mutation = useMutation({
    mutationFn: (input: TxInput) => saveTransaction(input, editing?.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      toast.success(editing ? "Запис оновлено" : "Запис додано");
      onOpenChange(false);
    },
    onError: () => setFormError("Не вдалося зберегти запис. Спробуйте ще раз."),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (mutation.isPending) return;
    setFormError(null);
    const result = transactionFormSchema.safeParse({ kind, amount, category, date, description });
    if (!result.success) {
      const nextErrors = transactionFieldErrors(result.error);
      setErrors(nextErrors);
      const firstField = (["amount", "date", "category", "description"] as const).find(
        (field) => nextErrors[field],
      );
      if (firstField) e.currentTarget.querySelector<HTMLElement>(`#${firstField}`)?.focus();
      return;
    }
    setErrors({});
    mutation.mutate(result.data);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Редагувати запис" : "Новий запис"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <fieldset disabled={mutation.isPending} className="space-y-4">
            <div
              className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1"
              role="radiogroup"
              aria-label="Тип"
            >
              {(["expense", "income"] as const).map((k) => (
                <Button
                  key={k}
                  variant="ghost"
                  type="button"
                  role="radio"
                  aria-checked={kind === k}
                  onClick={() => {
                    setKind(k);
                    setCategory("");
                  }}
                  className={cn(
                    "rounded-md py-2 text-sm font-semibold transition-colors",
                    kind === k
                      ? k === "expense"
                        ? "bg-card text-destructive shadow-sm"
                        : "bg-card text-success shadow-sm"
                      : "text-muted-foreground",
                  )}
                >
                  {k === "expense" ? "Витрата" : "Дохід"}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="amount">Сума, ₴</Label>
                <Input
                  id="amount"
                  required
                  inputMode="decimal"
                  maxLength={20}
                  placeholder="0.00"
                  value={amount}
                  aria-invalid={Boolean(errors.amount)}
                  aria-describedby={errors.amount ? "amount-error" : undefined}
                  onChange={(e) => setAmount(e.target.value)}
                />
                {errors.amount && (
                  <p id="amount-error" role="alert" className="text-sm text-destructive">
                    {errors.amount}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Дата</Label>
                <Input
                  id="date"
                  type="date"
                  required
                  min="0001-01-01"
                  max="9999-12-31"
                  value={date}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? "date-error" : undefined}
                  onChange={(e) => setDate(e.target.value)}
                />
                {errors.date && (
                  <p id="date-error" role="alert" className="text-sm text-destructive">
                    {errors.date}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Категорія</Label>
              <Select required value={category} onValueChange={setCategory}>
                <SelectTrigger
                  id="category"
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "category-error" : undefined}
                >
                  <SelectValue placeholder="Оберіть категорію" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                  {category && !(categories as readonly string[]).includes(category) && (
                    <SelectItem value={category}>{category}</SelectItem>
                  )}
                </SelectContent>
              </Select>
              {errors.category && (
                <p id="category-error" role="alert" className="text-sm text-destructive">
                  {errors.category}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Опис</Label>
              <Textarea
                id="description"
                rows={2}
                maxLength={200}
                placeholder="Напр., обід у їдальні"
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? "description-error" : undefined}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              {errors.description && (
                <p id="description-error" role="alert" className="text-sm text-destructive">
                  {errors.description}
                </p>
              )}
            </div>
          </fieldset>
          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Скасувати
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Зберегти
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
