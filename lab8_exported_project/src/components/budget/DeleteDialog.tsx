import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { deleteTransaction } from "@/lib/transactions";
import type { Transaction } from "@/lib/budget";

export function DeleteDialog({ tx, onClose }: { tx: Transaction | null; onClose: () => void }) {
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: (id: string) => deleteTransaction(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      toast.success("Запис видалено");
      onClose();
    },
    onError: () => toast.error("Не вдалося видалити запис"),
  });
  return (
    <AlertDialog open={!!tx} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Видалити запис?</AlertDialogTitle>
          <AlertDialogDescription>
            {tx
              ? `«${tx.description || tx.category}» буде видалено назавжди. Цю дію не можна скасувати.`
              : ""}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Скасувати</AlertDialogCancel>
          <AlertDialogAction
            className={buttonVariants({ variant: "destructive" })}
            disabled={m.isPending}
            onClick={(e) => {
              e.preventDefault();
              if (tx) m.mutate(tx.id);
            }}
          >
            {m.isPending ? "Видалення…" : "Видалити"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
