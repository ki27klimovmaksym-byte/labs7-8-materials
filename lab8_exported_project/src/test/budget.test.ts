import { describe, expect, it } from "vitest";
import {
  filterTransactions,
  matchesKind,
  monthRange,
  normalizeKind,
  summarize,
} from "@/lib/budget";

describe("budget rules", () => {
  it("balance = income minus expenses (negative amounts are expenses)", () => {
    expect(summarize([{ amount: 3000 }, { amount: -500 }, { amount: -250.5 }])).toEqual({
      income: 3000,
      expenses: 750.5,
      balance: 2249.5,
    });
  });
  it("month range covers the whole month", () => {
    expect(monthRange(new Date(2024, 1, 10))).toEqual({ from: "2024-02-01", to: "2024-02-29" });
  });
  it("filters by category and search text", () => {
    const items = [
      { category: "Їжа", description: "Кава" },
      { category: "Транспорт", description: "Метро" },
    ];
    expect(filterTransactions(items, "кав", "")).toHaveLength(1);
    expect(filterTransactions(items, "", "Транспорт")[0]?.description).toBe("Метро");
  });
  it("keeps only income (amount >= 0) or only expense (amount < 0)", () => {
    const items = [
      { category: "Стипендія", description: "Стипендія за березень", amount: 3000 },
      { category: "Їжа", description: "Кава", amount: -85 },
      { category: "Інше", description: "Повернення боргу", amount: 0 },
    ];
    expect(filterTransactions(items, "", "", "income").map((t) => t.description)).toEqual([
      "Стипендія за березень",
      "Повернення боргу",
    ]);
    expect(filterTransactions(items, "", "", "expense").map((t) => t.description)).toEqual([
      "Кава",
    ]);
    expect(filterTransactions(items, "", "", "all")).toHaveLength(3);
  });
  it("combines the kind switch with category and search text", () => {
    const items = [
      { category: "Їжа", description: "Кава", amount: -85 },
      { category: "Їжа", description: "Продукти", amount: -400 },
      { category: "Підробіток", description: "Кава на зміні", amount: 500 },
    ];
    expect(filterTransactions(items, "кав", "Їжа", "expense").map((t) => t.description)).toEqual([
      "Кава",
    ]);
    expect(filterTransactions(items, "кав", "Їжа", "income")).toHaveLength(0);
  });
  it("treats a missing amount as income and rejects unknown kinds", () => {
    expect(matchesKind(undefined, "income")).toBe(true);
    expect(matchesKind(undefined, "expense")).toBe(false);
    expect(normalizeKind("bogus")).toBe("all");
    expect(normalizeKind("expense")).toBe("expense");
  });
});
