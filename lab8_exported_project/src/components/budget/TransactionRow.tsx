import { Pencil, Trash2, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, formatMoney, type Transaction } from "@/lib/budget";
import { cn } from "@/lib/utils";

export function TransactionRow({
  tx,
  onEdit,
  onDelete,
}: {
  tx: Transaction;
  onEdit?: (t: Transaction) => void;
  onDelete?: (t: Transaction) => void;
}) {
  const income = tx.amount >= 0;
  const Icon = income ? ArrowDownLeft : ArrowUpRight;
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
      <span
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
          income ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive",
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold">{tx.description || tx.category}</p>
        <p className="truncate text-xs text-muted-foreground">
          {tx.category} · {formatDate(tx.date)}
        </p>
      </div>
      <div className="flex items-center gap-1">
        <span
          className={cn(
            "mr-1 whitespace-nowrap font-bold tabular-nums",
            income ? "text-success" : "text-foreground",
          )}
        >
          {income ? "+" : "−"}
          {formatMoney(Math.abs(tx.amount))}
        </span>
        {onEdit && (
          <Button size="icon" variant="ghost" aria-label="Редагувати" onClick={() => onEdit(tx)}>
            <Pencil className="h-4 w-4" />
          </Button>
        )}
        {onDelete && (
          <Button
            size="icon"
            variant="ghost"
            aria-label="Видалити"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(tx)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </li>
  );
}
