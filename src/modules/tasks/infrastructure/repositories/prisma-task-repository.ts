import { prisma } from "@/infrastructure/database/prisma";
import type {
  TaskFilter,
  TaskRepository,
} from "../../domain/repositories/task-repository";
import type { Task } from "../../domain/task";
import {
  isoDateToDbDate,
  toDomain,
  toPersistence,
} from "../mappers/task-mapper";

export class PrismaTaskRepository implements TaskRepository {
  async save(task: Task): Promise<void> {
    const { id, userId, createdAt, ...mutable } = toPersistence(task);

    const updated = await prisma.task.updateMany({
      where: { id, userId },
      data: mutable,
    });

    if (updated.count === 0) {
      await prisma.task.create({ data: { id, userId, createdAt, ...mutable } });
    }
  }

  async findById(userId: string, id: string): Promise<Task | null> {
    const row = await prisma.task.findFirst({ where: { id, userId } });
    return row === null ? null : toDomain(row);
  }

  async list(userId: string, filter: TaskFilter = {}): Promise<Task[]> {
    const dueDate = {
      ...(filter.dueFrom ? { gte: isoDateToDbDate(filter.dueFrom) } : {}),
      ...(filter.dueTo ? { lte: isoDateToDbDate(filter.dueTo) } : {}),
    };

    const rows = await prisma.task.findMany({
      where: {
        userId,
        ...(filter.statuses && filter.statuses.length > 0
          ? { status: { in: [...filter.statuses] } }
          : {}),
        ...(filter.priority ? { priority: filter.priority } : {}),
        ...(filter.categoryId ? { categoryId: filter.categoryId } : {}),
        ...(Object.keys(dueDate).length > 0 ? { dueDate } : {}),
      },
      orderBy: [
        { dueDate: { sort: "asc", nulls: "last" } },
        { createdAt: "desc" },
      ],
    });

    return rows.map(toDomain);
  }
}
