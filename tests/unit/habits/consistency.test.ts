import { describe, expect, it } from "vitest";
import { calculateConsistency } from "@/modules/habits/domain/services/consistency";

describe("calculateConsistency", () => {
  it("retorna a proporção de dias previstos que foram cumpridos", () => {
    const result = calculateConsistency({
      scheduled: ["2026-11-02", "2026-11-04", "2026-11-06", "2026-11-09"],
      completed: ["2026-11-02", "2026-11-04"],
      cancelled: [],
    });

    expect(result).toBe(0.5);
  });

  it("não penaliza dias cancelados", () => {
    const result = calculateConsistency({
      scheduled: ["2026-11-02", "2026-11-04", "2026-11-06", "2026-11-09"],
      completed: ["2026-11-02", "2026-11-04"],
      cancelled: ["2026-11-06", "2026-11-09"],
    });

    expect(result).toBe(1);
  });

  it("ignora conclusões em dias que não estavam programados", () => {
    const result = calculateConsistency({
      scheduled: ["2026-11-02", "2026-11-04"],
      completed: ["2026-11-02", "2026-11-03"],
      cancelled: [],
    });

    expect(result).toBe(0.5);
  });

  it("retorna null quando não havia nenhuma ocorrência prevista", () => {
    const result = calculateConsistency({
      scheduled: ["2026-11-02"],
      completed: [],
      cancelled: ["2026-11-02"],
    });

    expect(result).toBeNull();
  });
});
