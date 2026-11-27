import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Transaction } from "./budget";
import {
  transactionIdSchema,
  transactionInputSchema,
  type TxInput,
} from "./transaction-validation";

export const transactionsQuery = () =>
  queryOptions({
    queryKey: ["transactions"],
    queryFn: async (): Promise<Transaction[]> => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("date", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []).map((t) => ({ ...t, amount: Number(t.amount) }));
    },
  });

export type { TxInput } from "./transaction-validation";

export async function saveTransaction(input: TxInput, id?: string) {
  const validated = transactionInputSchema.parse(input);
  const validatedId = id !== undefined ? transactionIdSchema.parse(id) : undefined;
  const q =
    validatedId !== undefined
      ? supabase.from("transactions").update(validated).eq("id", validatedId)
      : supabase.from("transactions").insert(validated);
  const { data, error } = await q.select("id").single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Запис не збережено.");
  return data.id;
}

export async function deleteTransaction(id: string) {
  const validatedId = transactionIdSchema.parse(id);
  const { data, error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", validatedId)
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Запис не видалено.");
}
