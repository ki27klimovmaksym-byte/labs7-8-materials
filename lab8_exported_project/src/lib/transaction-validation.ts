import { z } from "zod";

const dateSchema = z
  .string()
  .min(1, "Вкажіть дату.")
  .pipe(z.iso.date({ error: "Вкажіть коректну календарну дату." }))
  .refine((value) => !value.startsWith("0000-"), "Вкажіть коректну календарну дату.");

const fields = {
  category: z
    .string()
    .trim()
    .min(1, "Оберіть категорію.")
    .max(100, "Категорія має містити не більше 100 символів."),
  date: dateSchema,
  description: z.string().trim().max(200, "Опис має містити не більше 200 символів."),
};

// Match numeric(12,2); reject values that would round to zero or overflow.
export const transactionFormSchema = z
  .object({
    kind: z.enum(["expense", "income"]),
    amount: z
      .string()
      .trim()
      .min(1, "Вкажіть суму.")
      .regex(/^\d+(?:[.,]\d{1,2})?$/, "Вкажіть додатну суму, не більше двох знаків після коми.")
      .transform((value) => Number(value.replace(",", ".")))
      .pipe(z.number().positive("Сума має бути понад нуль.").max(9999999999.99, "Сума завелика.")),
    ...fields,
  })
  .transform(({ kind, amount, ...rest }) => ({
    ...rest,
    amount: kind === "expense" ? -amount : amount,
  }));

export const transactionInputSchema = z.object({
  amount: z
    .number()
    .finite()
    .refine((value) => value !== 0, "Сума має бути понад нуль.")
    .refine((value) => Math.abs(value) <= 9999999999.99, "Сума завелика.")
    .refine(
      (value) => Math.abs(value * 100 - Math.round(value * 100)) < 0.0001,
      "Не більше двох знаків після коми.",
    ),
  ...fields,
});

export const transactionIdSchema = z.uuid();
export type TxInput = z.output<typeof transactionInputSchema>;
export type TransactionField = "amount" | "category" | "date" | "description";
export type TransactionErrors = Partial<Record<TransactionField, string>>;

export function transactionFieldErrors(error: z.ZodError): TransactionErrors {
  const errors: TransactionErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (field === "amount" || field === "category" || field === "date" || field === "description") {
      errors[field] ??= issue.message;
    }
  }
  return errors;
}
