export interface ConsistencyInput {
  /** Datas (YYYY-MM-DD) em que o hábito estava previsto. */
  scheduled: string[];
  /** Datas em que o hábito foi cumprido. */
  completed: string[];
  /** Datas previstas que foram canceladas e não contam na conta. */
  cancelled: string[];
}

/**
 * Consistência = dias previstos cumpridos ÷ dias previstos válidos.
 * Retorna um valor entre 0 e 1, ou null se não havia nada previsto.
 */
export function calculateConsistency(input: ConsistencyInput): number | null {
  const cancelled = new Set(input.cancelled);
  const completed = new Set(input.completed);

  const expected = input.scheduled.filter((date) => !cancelled.has(date));

  if (expected.length === 0) {
    return null;
  }

  const done = expected.filter((date) => completed.has(date)).length;

  return done / expected.length;
}
