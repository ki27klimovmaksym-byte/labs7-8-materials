import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const single = vi.fn();
  const select = vi.fn(() => ({ single }));
  const eq = vi.fn(() => ({ select }));
  const update = vi.fn(() => ({ eq }));
  const insert = vi.fn(() => ({ select }));
  const remove = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ update, insert, delete: remove }));
  return { from, update, insert, remove, eq, select, single };
});

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from } }));
import { deleteTransaction, saveTransaction } from "@/lib/transactions";

const id = "bbd88264-cd84-4cba-a5e0-41bc6a7a269f";
const input = { amount: -125.5, category: "Їжа", date: "2026-11-27", description: "Обід" };

describe("transaction writes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.single.mockResolvedValue({ data: { id }, error: null });
  });
  it("creates one transaction and returns its ID", async () => {
    expect(await saveTransaction(input)).toBe(id);
    expect(mocks.insert).toHaveBeenCalledExactlyOnceWith(input);
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("edits the same UUID without inserting a duplicate", async () => {
    expect(await saveTransaction({ ...input, amount: -200 }, id)).toBe(id);
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({ ...input, amount: -200 });
    expect(mocks.eq).toHaveBeenCalledExactlyOnceWith("id", id);
    expect(mocks.insert).not.toHaveBeenCalled();
  });
  it("does not fall back to insert when an update finds no accessible row", async () => {
    mocks.single.mockResolvedValue({ data: null, error: { message: "No row" } });
    await expect(saveTransaction(input, id)).rejects.toThrow("No row");
    expect(mocks.insert).not.toHaveBeenCalled();
  });
  it("rejects invalid input before making a write request", async () => {
    await expect(saveTransaction({ ...input, amount: 0 })).rejects.toThrow();
    await expect(saveTransaction({ ...input, date: "2026-02-29" })).rejects.toThrow();
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("rejects an empty edit ID instead of creating a new transaction", async () => {
    await expect(saveTransaction(input, "")).rejects.toThrow();
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("deletes only the specified UUID and requires an affected row", async () => {
    await deleteTransaction(id);
    expect(mocks.eq).toHaveBeenCalledExactlyOnceWith("id", id);
    mocks.single.mockResolvedValue({ data: null, error: { message: "No row" } });
    await expect(deleteTransaction(id)).rejects.toThrow("No row");
  });
});
