import { describe, expect, it } from "vitest";
import { ChangeTaskStatusUseCase } from "@/modules/tasks/application/use-cases/change-task-status";
import { FixedClock, InMemoryTaskRepository, makeTask } from "./fakes";

const NOW = new Date("2026-12-03T12:00:00Z");

function makeSut() {
  const tasks = new InMemoryTaskRepository();
  const useCase = new ChangeTaskStatusUseCase({
    tasks,
    clock: new FixedClock(NOW, "2026-12-03"),
  });
  return { tasks, useCase };
}

describe("ChangeTaskStatusUseCase", () => {
  it("conclui a tarefa e salva", async () => {
    const { tasks, useCase } = makeSut();
    tasks.items.set("task-1", makeTask());

    const result = await useCase.execute({
      userId: "user-1",
      taskId: "task-1",
      status: "DONE",
    });

    expect(result.status).toBe("DONE");
    expect(result.completedAt).toEqual(NOW);
    expect(tasks.items.get("task-1")?.status).toBe("DONE");
  });

  it("retorna não encontrada quando a tarefa não existe", async () => {
    const { useCase } = makeSut();

    await expect(
      useCase.execute({ userId: "user-1", taskId: "nada", status: "DONE" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("trata a tarefa de outro usuário como não encontrada", async () => {
    const { tasks, useCase } = makeSut();
    tasks.items.set("task-1", makeTask({ userId: "user-1" }));

    await expect(
      useCase.execute({ userId: "user-2", taskId: "task-1", status: "DONE" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(tasks.items.get("task-1")?.status).toBe("PENDING");
  });

  it("não salva quando a transição é inválida", async () => {
    const { tasks, useCase } = makeSut();
    tasks.items.set("task-1", makeTask({ status: "CANCELLED" }));

    await expect(
      useCase.execute({ userId: "user-1", taskId: "task-1", status: "DONE" }),
    ).rejects.toMatchObject({ code: "TASK_INVALID_TRANSITION" });
    expect(tasks.saveCalls).toBe(0);
  });
});
