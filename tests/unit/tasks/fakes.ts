import type {
  TaskFilter,
  TaskRepository,
} from "@/modules/tasks/domain/repositories/task-repository";
import type { Task } from "@/modules/tasks/domain/task";
import type {
  CategoryOwnership,
  Clock,
  IdGenerator,
} from "@/modules/tasks/application/interfaces/ports";

export class InMemoryTaskRepository implements TaskRepository {
  readonly items = new Map<string, Task>();
  saveCalls = 0;
  lastFilter: TaskFilter | undefined;

  async save(task: Task): Promise<void> {
    this.saveCalls += 1;
    this.items.set(task.id, task);
  }

  async findById(userId: string, id: string): Promise<Task | null> {
    const task = this.items.get(id);
    return task && task.userId === userId ? task : null;
  }

  async list(userId: string, filter?: TaskFilter): Promise<Task[]> {
    this.lastFilter = filter;
    return [...this.items.values()].filter((task) => task.userId === userId);
  }
}

export class FixedClock implements Clock {
  private readonly current: Date;
  private readonly day: string;

  constructor(current: Date, day: string) {
    this.current = current;
    this.day = day;
  }

  now(): Date {
    return this.current;
  }

  today(): string {
    return this.day;
  }
}

export class SequentialIds implements IdGenerator {
  private next = 1;

  generate(): string {
    const id = `task-${this.next}`;
    this.next += 1;
    return id;
  }
}

export class FakeCategoryOwnership implements CategoryOwnership {
  private readonly owned: ReadonlySet<string>;

  constructor(entries: ReadonlyArray<{ userId: string; categoryId: string }>) {
    this.owned = new Set(
      entries.map((entry) => `${entry.userId}:${entry.categoryId}`),
    );
  }

  async belongsToUser(userId: string, categoryId: string): Promise<boolean> {
    return this.owned.has(`${userId}:${categoryId}`);
  }
}

export function makeTask(overrides: Partial<Task> = {}): Task {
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
    createdAt: new Date("2026-12-01T12:00:00Z"),
    ...overrides,
  };
}
