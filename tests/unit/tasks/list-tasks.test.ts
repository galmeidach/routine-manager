import { describe, expect, it } from "vitest";
import { ListTasksUseCase } from "@/modules/tasks/application/use-cases/list-tasks";
import { FixedClock, InMemoryTaskRepository, makeTask } from "./fakes";

function makeSut() {
  const tasks = new InMemoryTaskRepository();
  const useCase = new ListTasksUseCase({
    tasks,
    clock: new FixedClock(new Date("2026-12-03T12:00:00Z"), "2026-12-03"),
  });
  return { tasks, useCase };
}

describe("ListTasksUseCase", () => {
  it("lista apenas as tarefas do usuário", async () => {
    const { tasks, useCase } = makeSut();
    tasks.items.set("a", makeTask({ id: "a", userId: "user-1" }));
    tasks.items.set("b", makeTask({ id: "b", userId: "user-1" }));
    tasks.items.set("c", makeTask({ id: "c", userId: "user-2" }));

    const result = await useCase.execute({ userId: "user-1" });

    expect(result.map((task) => task.id).sort()).toEqual(["a", "b"]);
  });

  it("marca como atrasadas usando o dia de hoje do relógio", async () => {
    const { tasks, useCase } = makeSut();
    tasks.items.set("late", makeTask({ id: "late", dueDate: "2026-12-02" }));
    tasks.items.set("today", makeTask({ id: "today", dueDate: "2026-12-03" }));
    tasks.items.set("none", makeTask({ id: "none" }));

    const result = await useCase.execute({ userId: "user-1" });
    const overdueById = Object.fromEntries(
      result.map((task) => [task.id, task.isOverdue]),
    );

    expect(overdueById).toEqual({ late: true, today: false, none: false });
  });

  it("repassa o filtro ao repositório", async () => {
    const { tasks, useCase } = makeSut();
    const filter = {
      statuses: ["PENDING"] as const,
      priority: "HIGH" as const,
    };

    await useCase.execute({ userId: "user-1", filter });

    expect(tasks.lastFilter).toEqual(filter);
  });
});
