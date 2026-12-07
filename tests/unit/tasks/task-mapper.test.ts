import { describe, expect, it } from "vitest";
import {
  dbDateToIsoDate,
  isoDateToDbDate,
  toDomain,
  toPersistence,
} from "@/modules/tasks/infrastructure/mappers/task-mapper";
import { makeTask } from "./fakes";

describe("task mapper", () => {
  it("converte a data do banco (meia-noite UTC) para texto", () => {
    expect(dbDateToIsoDate(new Date("2026-12-03T00:00:00.000Z"))).toBe(
      "2026-12-03",
    );
  });

  it("converte o texto para meia-noite UTC", () => {
    expect(isoDateToDbDate("2026-12-03").toISOString()).toBe(
      "2026-12-03T00:00:00.000Z",
    );
  });

  it("mantém campos nulos como nulos", () => {
    const task = makeTask();

    const row = toPersistence(task);

    expect(row.dueDate).toBeNull();
    expect(toDomain(row).dueDate).toBeNull();
  });

  it("não perde nada na ida e volta", () => {
    const task = makeTask({
      description: "Detalhes",
      notes: "Observação",
      categoryId: "cat-1",
      priority: "HIGH",
      status: "IN_PROGRESS",
      dueDate: "2026-12-05",
      dueTime: 600,
    });

    expect(toDomain(toPersistence(task))).toEqual(task);
  });
});
