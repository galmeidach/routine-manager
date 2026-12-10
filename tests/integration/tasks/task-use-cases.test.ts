import { beforeEach, describe, expect, it } from "vitest";
import { taskUseCases } from "@/modules/tasks/composition";
import { prisma } from "@/infrastructure/database/prisma";
import {
  createCategory,
  createUser,
  resetDatabase,
  USER_A,
  USER_B,
} from "../support/db";

beforeEach(async () => {
  await resetDatabase();
  await createUser(USER_A, "a@example.com");
  await createUser(USER_B, "b@example.com");
});

describe("casos de uso de tarefas com o banco real", () => {
  it("cria, lista como atrasada e conclui uma tarefa", async () => {
    const created = await taskUseCases.create.execute({
      userId: USER_A,
      title: "Revisar orçamento",
      dueDate: "2020-01-01",
    });

    const [listed] = await taskUseCases.list.execute({ userId: USER_A });
    expect(listed).toMatchObject({ id: created.id, isOverdue: true });

    const done = await taskUseCases.changeStatus.execute({
      userId: USER_A,
      taskId: created.id,
      status: "DONE",
    });
    expect(done.status).toBe("DONE");

    const [after] = await taskUseCases.list.execute({ userId: USER_A });
    expect(after).toMatchObject({ status: "DONE", isOverdue: false });
  });

  it("rejeita a categoria de outro usuário e não grava nada", async () => {
    const foreignCategory = await createCategory(USER_B, "Estudos");

    await expect(
      taskUseCases.create.execute({
        userId: USER_A,
        title: "Estudar",
        categoryId: foreignCategory,
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(await prisma.task.count()).toBe(0);
  });

  it("não deixa um usuário mudar o status da tarefa de outro", async () => {
    const task = await taskUseCases.create.execute({
      userId: USER_A,
      title: "Privada",
    });

    await expect(
      taskUseCases.changeStatus.execute({
        userId: USER_B,
        taskId: task.id,
        status: "DONE",
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
