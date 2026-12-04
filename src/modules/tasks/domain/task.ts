import { isValidIsoDate } from "@/shared/date/iso-date";
import { DomainError } from "@/shared/errors/domain-error";

export const TASK_STATUSES = [
  "PENDING",
  "IN_PROGRESS",
  "DONE",
  "CANCELLED",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  notes: string | null;
  categoryId: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  dueTime: number | null;
  completedAt: Date | null;
  createdAt: Date;
}

export interface CreateTaskInput {
  userId: string;
  title: string;
  description?: string | null;
  notes?: string | null;
  categoryId?: string | null;
  priority?: TaskPriority;
  dueDate?: string | null;
  dueTime?: number | null;
}

export interface CreateTaskContext {
  id: string;
  now: Date;
}

const TITLE_MAX_LENGTH = 200;
const MINUTES_IN_DAY = 1440;

const ALLOWED_TRANSITIONS: Record<TaskStatus, readonly TaskStatus[]> = {
  PENDING: ["IN_PROGRESS", "DONE", "CANCELLED"],
  IN_PROGRESS: ["PENDING", "DONE", "CANCELLED"],
  DONE: ["PENDING"],
  CANCELLED: ["PENDING"],
};

const OPEN_STATUSES: readonly TaskStatus[] = ["PENDING", "IN_PROGRESS"];

export function createTask(
  input: CreateTaskInput,
  context: CreateTaskContext,
): Task {
  const title = input.title.trim();

  if (title.length === 0) {
    throw new DomainError("TASK_TITLE_REQUIRED", "O título é obrigatório.");
  }
  if (title.length > TITLE_MAX_LENGTH) {
    throw new DomainError(
      "TASK_TITLE_TOO_LONG",
      `O título deve ter no máximo ${TITLE_MAX_LENGTH} caracteres.`,
    );
  }

  const dueDate = input.dueDate ?? null;
  const dueTime = input.dueTime ?? null;

  if (dueDate !== null && !isValidIsoDate(dueDate)) {
    throw new DomainError(
      "TASK_DATE_INVALID",
      "A data de vencimento é inválida.",
    );
  }
  if (dueTime !== null) {
    if (dueDate === null) {
      throw new DomainError(
        "TASK_TIME_WITHOUT_DATE",
        "Defina uma data de vencimento para usar horário.",
      );
    }
    if (
      !Number.isInteger(dueTime) ||
      dueTime < 0 ||
      dueTime >= MINUTES_IN_DAY
    ) {
      throw new DomainError("TASK_TIME_INVALID", "O horário é inválido.");
    }
  }

  return {
    id: context.id,
    userId: input.userId,
    title,
    description: input.description ?? null,
    notes: input.notes ?? null,
    categoryId: input.categoryId ?? null,
    priority: input.priority ?? "MEDIUM",
    status: "PENDING",
    dueDate,
    dueTime,
    completedAt: null,
    createdAt: context.now,
  };
}

export function changeTaskStatus(
  task: Task,
  next: TaskStatus,
  now: Date,
): Task {
  if (!ALLOWED_TRANSITIONS[task.status].includes(next)) {
    throw new DomainError(
      "TASK_INVALID_TRANSITION",
      `Não é possível mudar a tarefa de ${task.status} para ${next}.`,
    );
  }

  return { ...task, status: next, completedAt: next === "DONE" ? now : null };
}

export function isOverdue(task: Task, today: string): boolean {
  return (
    task.dueDate !== null &&
    task.dueDate < today &&
    OPEN_STATUSES.includes(task.status)
  );
}
