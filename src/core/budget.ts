/** Per-base daily request budget (stub — critical for WoS in Hito 5). */

export type BaseId = 'scopus' | 'wos' | 'acm' | 'import';

export interface BudgetState {
  used: number;
  limit: number;
  day: string; // YYYY-MM-DD UTC
}

const memory = new Map<BaseId, BudgetState>();

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getBudget(base: BaseId, defaultLimit: number): BudgetState {
  const day = todayUtc();
  const current = memory.get(base);
  if (!current || current.day !== day) {
    const fresh: BudgetState = { used: 0, limit: defaultLimit, day };
    memory.set(base, fresh);
    return fresh;
  }
  return current;
}

export function recordRequest(base: BaseId, defaultLimit: number, n = 1): BudgetState {
  const state = getBudget(base, defaultLimit);
  state.used += n;
  memory.set(base, state);
  return state;
}

export function remaining(base: BaseId, defaultLimit: number): number {
  const state = getBudget(base, defaultLimit);
  return Math.max(0, state.limit - state.used);
}
