import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import type { Task } from "@/modules/tasks/domain/task";
import { PrismaTaskRepository } from "@/modules/tasks/infrastructure/repositories/prisma-task-repository";
import { prisma } from "@/infrastructure/database/prisma";
import { makeTask } from "../../unit/tasks/fakes";
import {
  createCategory,
  createUser,
  resetDatabase,
  USER_A,
  USER_B,
} from "../support/db";

const repository = new PrismaTaskRepository();

function buildTask(overrides: Partial<Task> = {}): Task {
  return makeTask({ id: randomUUID(), userId: USER_A, ...overrides });
}

async function idsOf(
  userId: string,
  filter?: Parameters<PrismaTaskRepository["list"]>[1],
) {
  return (await repository.list(userId, filter)).map((task) => task.id);
}

beforeEach(async () => {
  await resetDatabase();
  await createUser(USER_A, "a@example.com");
  await createUser(USER_B, "b@example.com");
});

describe("save e findById", () => {
  it("guarda e recupera a tarefa sem perder nenhum campo", async () => {
    const categoryId = await createCategory(USER_A, "Estudos");
    const task = buildTask({
      description: "Detalhes",
      notes: "Observação",
      categoryId,
      priority: "HIGH",
      status: "IN_PROGRESS",
      dueDate: "2026-12-05",
      dueTime: 600,
    });

    await repository.save(task);

    expect(await repository.findById(USER_A, task.id)).toEqual(task);
  });

  it("atualiza a tarefa existente em vez de duplicar", async () => {
    const task = buildTask();
    await repository.save(task);

    await repository.save({ ...task, status: "DONE", completedAt: new Date() });

    expect(await prisma.task.count()).toBe(1);
    expect((await repository.findById(USER_A, task.id))?.status).toBe("DONE");
  });

  it("guarda a data de vencimento no mesmo dia, sem deslocar por fuso", async () => {
    const task = buildTask({ dueDate: "2026-12-05" });

    await repository.save(task);

    const rows = await prisma.$queryRaw<{ due: string }[]>`
      select "dueDate"::text as due from "Task" where id = ${task.id}::uuid`;
    expect(rows[0]?.due).toBe("2026-12-05");
  });

  it("não devolve a tarefa de outro usuário", async () => {
    const task = buildTask();
    await repository.save(task);

    expect(await repository.findById(USER_B, task.id)).toBeNull();
  });

  it("não permite sobrescrever a tarefa de outro usuário", async () => {
    const task = buildTask({ title: "Original" });
    await repository.save(task);

    await expect(
      repository.save({ ...task, userId: USER_B, title: "Invadida" }),
    ).rejects.toThrow();

    expect((await repository.findById(USER_A, task.id))?.title).toBe(
      "Original",
    );
  });
});

describe("list", () => {
  it("lista só as tarefas do usuário", async () => {
    const mine = buildTask();
    const theirs = buildTask({ userId: USER_B });
    await repository.save(mine);
    await repository.save(theirs);

    expect(await idsOf(USER_A)).toEqual([mine.id]);
  });

  it("ordena por vencimento, deixa as sem data por último e desempata pela criação mais recente", async () => {
    const noDateOld = buildTask({
      createdAt: new Date("2026-12-01T10:00:00Z"),
    });
    const noDateNew = buildTask({
      createdAt: new Date("2026-12-02T10:00:00Z"),
    });
    const late = buildTask({ dueDate: "2026-12-10" });
    const early = buildTask({ dueDate: "2026-12-05" });
    for (const task of [noDateOld, late, noDateNew, early]) {
      await repository.save(task);
    }

    expect(await idsOf(USER_A)).toEqual([
      early.id,
      late.id,
      noDateNew.id,
      noDateOld.id,
    ]);
  });

  it("filtra por status", async () => {
    const pending = buildTask({ status: "PENDING" });
    const done = buildTask({ status: "DONE" });
    const cancelled = buildTask({ status: "CANCELLED" });
    for (const task of [pending, done, cancelled]) {
      await repository.save(task);
    }

    const ids = await idsOf(USER_A, { statuses: ["PENDING", "DONE"] });

    expect(ids.sort()).toEqual([pending.id, done.id].sort());
  });

  it("filtra por prioridade", async () => {
    const high = buildTask({ priority: "HIGH" });
    await repository.save(high);
    await repository.save(buildTask({ priority: "LOW" }));

    expect(await idsOf(USER_A, { priority: "HIGH" })).toEqual([high.id]);
  });

  it("filtra por categoria", async () => {
    const categoryId = await createCategory(USER_A, "Estudos");
    const inCategory = buildTask({ categoryId });
    await repository.save(inCategory);
    await repository.save(buildTask());

    expect(await idsOf(USER_A, { categoryId })).toEqual([inCategory.id]);
  });

  it("filtra por intervalo de vencimento, inclusive nas pontas, e ignora tarefas sem data", async () => {
    const before = buildTask({ dueDate: "2026-12-04" });
    const start = buildTask({ dueDate: "2026-12-05" });
    const end = buildTask({ dueDate: "2026-12-07" });
    const after = buildTask({ dueDate: "2026-12-08" });
    const noDate = buildTask();
    for (const task of [before, start, end, after, noDate]) {
      await repository.save(task);
    }

    const ids = await idsOf(USER_A, {
      dueFrom: "2026-12-05",
      dueTo: "2026-12-07",
    });

    expect(ids).toEqual([start.id, end.id]);
  });

  it("combina os filtros com e", async () => {
    const match = buildTask({
      status: "PENDING",
      priority: "HIGH",
      dueDate: "2026-12-05",
    });
    await repository.save(match);
    await repository.save(
      buildTask({ status: "DONE", priority: "HIGH", dueDate: "2026-12-05" }),
    );
    await repository.save(
      buildTask({ status: "PENDING", priority: "LOW", dueDate: "2026-12-05" }),
    );
    await repository.save(
      buildTask({ status: "PENDING", priority: "HIGH", dueDate: "2026-12-20" }),
    );

    const ids = await idsOf(USER_A, {
      statuses: ["PENDING"],
      priority: "HIGH",
      dueTo: "2026-12-10",
    });

    expect(ids).toEqual([match.id]);
  });
});
