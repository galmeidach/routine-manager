import { describe, expect, it } from "vitest";
import {
  changeTaskStatus,
  createTask,
  isOverdue,
  type Task,
} from "@/modules/tasks/domain/task";
import { DomainError } from "@/shared/errors/domain-error";

const NOW = new Date("2026-12-03T12:00:00Z");

function codeOf(action: () => unknown): string | undefined {
  try {
    action();
  } catch (error) {
    return error instanceof DomainError ? error.code : undefined;
  }
  return undefined;
}

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "task-1",
    userId: "user-1",
    title: "Revisar orçamento",
    description: null,
    notes: null,
    categoryId: null,
    priority: "MEDIUM",
    status: "PENDING",
    dueDate: null,
    dueTime: null,
    completedAt: null,
    createdAt: NOW,
    ...overrides,
  };
}

describe("createTask", () => {
  const context = { id: "task-1", now: NOW };

  it("cria pendente, com prioridade média e título sem espaços nas pontas", () => {
    const task = createTask(
      { userId: "user-1", title: "  Revisar orçamento  " },
      context,
    );

    expect(task.title).toBe("Revisar orçamento");
    expect(task.status).toBe("PENDING");
    expect(task.priority).toBe("MEDIUM");
    expect(task.completedAt).toBeNull();
    expect(task.createdAt).toEqual(NOW);
  });

  it("rejeita título vazio ou só com espaços", () => {
    expect(
      codeOf(() => createTask({ userId: "user-1", title: "   " }, context)),
    ).toBe("TASK_TITLE_REQUIRED");
  });

  it("rejeita título com mais de 200 caracteres", () => {
    expect(
      codeOf(() =>
        createTask({ userId: "user-1", title: "a".repeat(201) }, context),
      ),
    ).toBe("TASK_TITLE_TOO_LONG");
  });

  it("rejeita data de vencimento inexistente", () => {
    expect(
      codeOf(() =>
        createTask(
          { userId: "user-1", title: "Teste", dueDate: "2026-02-30" },
          context,
        ),
      ),
    ).toBe("TASK_DATE_INVALID");
  });

  it("rejeita horário sem data de vencimento", () => {
    expect(
      codeOf(() =>
        createTask({ userId: "user-1", title: "Teste", dueTime: 600 }, context),
      ),
    ).toBe("TASK_TIME_WITHOUT_DATE");
  });

  it("rejeita horário fora do intervalo do dia", () => {
    expect(
      codeOf(() =>
        createTask(
          {
            userId: "user-1",
            title: "Teste",
            dueDate: "2026-12-04",
            dueTime: 1440,
          },
          context,
        ),
      ),
    ).toBe("TASK_TIME_INVALID");
  });
});

describe("changeTaskStatus", () => {
  it("registra o momento da conclusão ao concluir", () => {
    const done = changeTaskStatus(makeTask(), "DONE", NOW);

    expect(done.status).toBe("DONE");
    expect(done.completedAt).toEqual(NOW);
  });

  it("apaga o momento da conclusão ao reabrir", () => {
    const done = makeTask({ status: "DONE", completedAt: NOW });

    const reopened = changeTaskStatus(done, "PENDING", NOW);

    expect(reopened.status).toBe("PENDING");
    expect(reopened.completedAt).toBeNull();
  });

  it("não permite concluir uma tarefa cancelada", () => {
    const cancelled = makeTask({ status: "CANCELLED" });

    expect(codeOf(() => changeTaskStatus(cancelled, "DONE", NOW))).toBe(
      "TASK_INVALID_TRANSITION",
    );
  });

  it("rejeita a transição para o mesmo status", () => {
    expect(codeOf(() => changeTaskStatus(makeTask(), "PENDING", NOW))).toBe(
      "TASK_INVALID_TRANSITION",
    );
  });

  it("não altera o objeto original", () => {
    const original = makeTask();

    changeTaskStatus(original, "DONE", NOW);

    expect(original.status).toBe("PENDING");
    expect(original.completedAt).toBeNull();
  });
});

describe("isOverdue", () => {
  it("está atrasada quando o vencimento é anterior a hoje e a tarefa está aberta", () => {
    const task = makeTask({ dueDate: "2026-12-02" });

    expect(isOverdue(task, "2026-12-03")).toBe(true);
  });

  it("não está atrasada quando vence hoje", () => {
    const task = makeTask({ dueDate: "2026-12-03" });

    expect(isOverdue(task, "2026-12-03")).toBe(false);
  });

  it("nunca está atrasada se foi concluída ou cancelada", () => {
    const done = makeTask({ dueDate: "2026-12-01", status: "DONE" });
    const cancelled = makeTask({ dueDate: "2026-12-01", status: "CANCELLED" });

    expect(isOverdue(done, "2026-12-03")).toBe(false);
    expect(isOverdue(cancelled, "2026-12-03")).toBe(false);
  });

  it("não está atrasada sem data de vencimento", () => {
    expect(isOverdue(makeTask(), "2026-12-03")).toBe(false);
  });
});
