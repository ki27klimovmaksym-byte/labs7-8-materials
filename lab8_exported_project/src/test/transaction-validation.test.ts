import { describe, expect, it } from "vitest";
import { transactionFormSchema, transactionInputSchema } from "@/lib/transaction-validation";

const form = {
  kind: "expense",
  amount: "125,50",
  category: "Їжа",
  date: "2026-11-27",
  description: "Обід",
};

describe("transaction validation", () => {
  it("requires amount, category and date; keeps description optional", () => {
    for (const field of ["amount", "category", "date"]) {
      const result = transactionFormSchema.safeParse({ ...form, [field]: "" });
      expect(result.success).toBe(false);
      if (!result.success)
        expect(result.error.issues.some((issue) => issue.path[0] === field)).toBe(true);
    }
    expect(transactionFormSchema.safeParse({ ...form, description: "" }).success).toBe(true);
  });
  it("requires the entered amount to be strictly above zero", () => {
    for (const amount of ["0", "0.00", "-10", "NaN", "Infinity", "0.001", "10000000000"]) {
      expect(transactionFormSchema.safeParse({ ...form, amount }).success).toBe(false);
    }
    expect(transactionFormSchema.parse({ ...form, amount: "0.01" }).amount).toBe(-0.01);
  });
  it("accepts only real calendar dates, including valid leap days", () => {
    for (const date of [
      "2026-02-29",
      "2026-04-31",
      "2026-13-01",
      "2026-00-10",
      "0000-01-01",
      "27.11.2026",
    ]) {
      expect(transactionFormSchema.safeParse({ ...form, date }).success).toBe(false);
    }
    expect(transactionFormSchema.safeParse({ ...form, date: "2024-02-29" }).success).toBe(true);
  });
  it("stores expenses as negative and income as positive amounts", () => {
    expect(transactionFormSchema.parse(form).amount).toBe(-125.5);
    expect(transactionFormSchema.parse({ ...form, kind: "income" }).amount).toBe(125.5);
  });
  it("validates the signed write payload and field lengths independently", () => {
    const input = transactionFormSchema.parse(form);
    for (const amount of [0, NaN, Infinity, 0.001, -10000000000]) {
      expect(transactionInputSchema.safeParse({ ...input, amount }).success).toBe(false);
    }
    expect(transactionInputSchema.safeParse({ ...input, category: "  " }).success).toBe(false);
    expect(
      transactionInputSchema.safeParse({ ...input, description: "a".repeat(201) }).success,
    ).toBe(false);
    expect(transactionInputSchema.safeParse({ ...input, category: "a".repeat(101) }).success).toBe(
      false,
    );
    expect(transactionInputSchema.safeParse(input).success).toBe(true);
  });
});
