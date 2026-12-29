import { describe, expect, it } from "vitest";
import { buildExpenseFilter } from "../src/utils/expenseFilter";

const householdId = "64b7f0c2a1b2c3d4e5f60718";

describe("buildExpenseFilter", () => {
  it("adds only the household when the query is empty", () => {
    const filter = buildExpenseFilter(householdId, { q: "", category: undefined });

    expect(Object.keys(filter)).toEqual(["household"]);
  });

  it("adds text search and category", () => {
    const filter = buildExpenseFilter(householdId, { q: "milk", category: "groceries" });

    expect(filter.$text).toEqual({ $search: "milk" });
    expect(filter.category).toBe("groceries");
  });

  it("throws when the date range is reversed", () => {
    expect(() =>
      buildExpenseFilter(householdId, { from: "2026-12-10", to: "2026-12-01" })
    ).toThrow();
  });
});
