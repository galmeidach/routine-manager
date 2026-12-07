import { describe, expect, it } from "vitest";
import { CreateTaskUseCase } from "@/modules/tasks/application/use-cases/create-task";
import {
  FakeCategoryOwnership,
  FixedClock,
  InMemoryTaskRepository,
  SequentialIds,
} from "./fakes";

const NOW = new Date("2026-12-03T12:00:00Z");

function makeSut() {
  const tasks = new InMemoryTaskRepository();
  const useCase = new CreateTaskUseCase({
    tasks,
    categories: new FakeCategoryOwnership([
      { userId: "user-1", categoryId: "cat-1" },
    ]),
    clock: new FixedClock(NOW, "2026-12-03"),
    ids: new SequentialIds(),
  });
  return { tasks, useCase };
}

describe("CreateTaskUseCase", () => {
  it("cria e salva a tarefa para o usuário", async () => {
    const { tasks, useCase } = makeSut();

    const task = await useCase.execute({
      userId: "user-1",
      title: "Revisar orçamento",
    });

    expect(task).toMatchObject({
      id: "task-1",
      userId: "user-1",
      status: "PENDING",
      createdAt: NOW,
    });
    expect(tasks.items.get("task-1")).toEqual(task);
  });

  it("não salva quando uma regra do domínio é violada", async () => {
    const { tasks, useCase } = makeSut();

    await expect(
      useCase.execute({ userId: "user-1", title: "   " }),
    ).rejects.toMatchObject({ code: "TASK_TITLE_REQUIRED" });
    expect(tasks.saveCalls).toBe(0);
  });

  it("aceita uma categoria do próprio usuário", async () => {
    const { useCase } = makeSut();

    const task = await useCase.execute({
      userId: "user-1",
      title: "Estudar Docker",
      categoryId: "cat-1",
    });

    expect(task.categoryId).toBe("cat-1");
  });

  it("rejeita categoria de outro usuário sem salvar nada", async () => {
    const { tasks, useCase } = makeSut();

    await expect(
      useCase.execute({
        userId: "user-2",
        title: "Estudar Docker",
        categoryId: "cat-1",
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(tasks.saveCalls).toBe(0);
  });
});
