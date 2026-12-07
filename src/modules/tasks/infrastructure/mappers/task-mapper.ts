import type { Task, TaskPriority, TaskStatus } from "../../domain/task";

export interface TaskRow {
  id: string;
  userId: string;
  categoryId: string | null;
  title: string;
  description: string | null;
  notes: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: Date | null;
  dueTime: number | null;
  completedAt: Date | null;
  createdAt: Date;
}

export function isoDateToDbDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function dbDateToIsoDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function toDomain(row: TaskRow): Task {
  return {
    id: row.id,
    userId: row.userId,
    categoryId: row.categoryId,
    title: row.title,
    description: row.description,
    notes: row.notes,
    priority: row.priority,
    status: row.status,
    dueDate: row.dueDate === null ? null : dbDateToIsoDate(row.dueDate),
    dueTime: row.dueTime,
    completedAt: row.completedAt,
    createdAt: row.createdAt,
  };
}

export function toPersistence(task: Task): TaskRow {
  return {
    id: task.id,
    userId: task.userId,
    categoryId: task.categoryId,
    title: task.title,
    description: task.description,
    notes: task.notes,
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate === null ? null : isoDateToDbDate(task.dueDate),
    dueTime: task.dueTime,
    completedAt: task.completedAt,
    createdAt: task.createdAt,
  };
}
