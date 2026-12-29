type Id = string;

export type Share = { user: Id; amountAgorot: number };

export type ExpenseForBalance = {
  paidBy: Id;
  amountAgorot: number;
  shares: Share[];
};

export type SettlementForBalance = {
  from: Id;
  to: Id;
  amountAgorot: number;
};

export type Debt = { from: Id; to: Id; amountAgorot: number };

export function splitEqually(amountAgorot: number, userIds: Id[]): Share[] {
  if (userIds.length === 0) {
    throw new Error("Cannot split between zero users");
  }

  const base = Math.floor(amountAgorot / userIds.length);
  let remainder = amountAgorot - base * userIds.length;

  return userIds.map((user) => {
    const extra = remainder > 0 ? 1 : 0;
    remainder -= extra;
    return { user, amountAgorot: base + extra };
  });
}

export function computeBalances(
  memberIds: Id[],
  expenses: ExpenseForBalance[],
  settlements: SettlementForBalance[]
): Record<Id, number> {
  const balances: Record<Id, number> = {};
  for (const id of memberIds) {
    balances[id] = 0;
  }

  const add = (id: Id, amount: number) => {
    balances[id] = (balances[id] ?? 0) + amount;
  };

  for (const expense of expenses) {
    add(expense.paidBy, expense.amountAgorot);
    for (const share of expense.shares) {
      add(share.user, -share.amountAgorot);
    }
  }

  for (const settlement of settlements) {
    add(settlement.from, settlement.amountAgorot);
    add(settlement.to, -settlement.amountAgorot);
  }

  return balances;
}

export function simplifyDebts(balances: Record<Id, number>): Debt[] {
  const debtors = Object.entries(balances)
    .filter(([, amount]) => amount < 0)
    .map(([id, amount]) => ({ id, left: -amount }))
    .sort((a, b) => b.left - a.left);

  const creditors = Object.entries(balances)
    .filter(([, amount]) => amount > 0)
    .map(([id, amount]) => ({ id, left: amount }))
    .sort((a, b) => b.left - a.left);

  const debts: Debt[] = [];
  let d = 0;
  let c = 0;

  while (d < debtors.length && c < creditors.length) {
    const debtor = debtors[d];
    const creditor = creditors[c];
    const amountAgorot = Math.min(debtor.left, creditor.left);

    debts.push({ from: debtor.id, to: creditor.id, amountAgorot });
    debtor.left -= amountAgorot;
    creditor.left -= amountAgorot;

    if (debtor.left === 0) d += 1;
    if (creditor.left === 0) c += 1;
  }

  return debts;
}

export function canManageExpense(
  userId: Id,
  expense: { paidBy: Id; createdBy?: Id },
  membershipRole: "owner" | "member"
) {
  if (membershipRole === "owner") return true;
  return expense.paidBy === userId || expense.createdBy === userId;
}
