import { describe, expect, it } from "vitest";
import {
  canManageExpense,
  computeBalances,
  simplifyDebts,
  splitEqually,
} from "../src/utils/money";

describe("splitEqually", () => {
  it("splits 10000 agorot between three users as 3334, 3333, 3333", () => {
    const shares = splitEqually(10000, ["a", "b", "c"]);

    expect(shares.map((s) => s.amountAgorot)).toEqual([3334, 3333, 3333]);
  });

  it("always sums to the original amount", () => {
    const shares = splitEqually(9999, ["a", "b", "c", "d", "e", "f", "g"]);
    const total = shares.reduce((sum, s) => sum + s.amountAgorot, 0);

    expect(total).toBe(9999);
  });

  it("throws when there are no users", () => {
    expect(() => splitEqually(100, [])).toThrow();
  });
});

describe("computeBalances", () => {
  it("gives the payer a positive balance and the others a negative one", () => {
    const balances = computeBalances(
      ["a", "b"],
      [{ paidBy: "a", amountAgorot: 1000, shares: splitEqually(1000, ["a", "b"]) }],
      []
    );

    expect(balances).toEqual({ a: 500, b: -500 });
  });

  it("always sums to zero", () => {
    const balances = computeBalances(
      ["a", "b", "c"],
      [
        { paidBy: "a", amountAgorot: 10000, shares: splitEqually(10000, ["a", "b", "c"]) },
        { paidBy: "b", amountAgorot: 4500, shares: splitEqually(4500, ["a", "b"]) },
      ],
      [{ from: "c", to: "a", amountAgorot: 1000 }]
    );
    const total = Object.values(balances).reduce((sum, value) => sum + value, 0);

    expect(total).toBe(0);
  });

  it("a settlement moves the balance toward zero", () => {
    const balances = computeBalances(
      ["a", "b"],
      [{ paidBy: "a", amountAgorot: 1000, shares: splitEqually(1000, ["a", "b"]) }],
      [{ from: "b", to: "a", amountAgorot: 500 }]
    );

    expect(balances).toEqual({ a: 0, b: 0 });
  });
});

describe("simplifyDebts", () => {
  it("lists who owes whom", () => {
    const debts = simplifyDebts({ a: 5000, b: -2000, c: -3000 });

    expect(debts).toEqual([
      { from: "c", to: "a", amountAgorot: 3000 },
      { from: "b", to: "a", amountAgorot: 2000 },
    ]);
  });

  it("returns an empty list when everyone is settled", () => {
    expect(simplifyDebts({ a: 0, b: 0 })).toEqual([]);
  });

  it("clears every balance when all the debts are paid", () => {
    const balances = { a: 700, b: 300, c: -400, d: -600 };
    const after = computeBalances([], [], simplifyDebts(balances));

    for (const [id, amount] of Object.entries(balances)) {
      expect(amount + after[id]).toBe(0);
    }
  });
});

describe("canManageExpense", () => {
  it("allows the payer", () => {
    expect(canManageExpense("a", { paidBy: "a" }, "member")).toBe(true);
  });

  it("allows the owner", () => {
    expect(canManageExpense("b", { paidBy: "a" }, "owner")).toBe(true);
  });

  it("blocks another member", () => {
    expect(canManageExpense("b", { paidBy: "a" }, "member")).toBe(false);
  });
});
