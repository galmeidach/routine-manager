import type { Task, TaskPriority, TaskStatus } from "../task";

export interface TaskFilter {
  statuses?: readonly TaskStatus[];
  priority?: TaskPriority;
  categoryId?: string;
  dueFrom?: string;
  dueTo?: string;
}

export interface TaskRepository {
  save(task: Task): Promise<void>;
  findById(userId: string, id: string): Promise<Task | null>;
  list(userId: string, filter?: TaskFilter): Promise<Task[]>;
}
