import { NotFoundError } from "@/shared/errors/not-found-error";
import type { TaskRepository } from "../../domain/repositories/task-repository";
import {
  changeTaskStatus,
  type Task,
  type TaskStatus,
} from "../../domain/task";
import type { Clock } from "../interfaces/ports";

export interface ChangeTaskStatusInput {
  userId: string;
  taskId: string;
  status: TaskStatus;
}

export interface ChangeTaskStatusDependencies {
  tasks: TaskRepository;
  clock: Clock;
}

export class ChangeTaskStatusUseCase {
  private readonly deps: ChangeTaskStatusDependencies;

  constructor(deps: ChangeTaskStatusDependencies) {
    this.deps = deps;
  }

  async execute(input: ChangeTaskStatusInput): Promise<Task> {
    const task = await this.deps.tasks.findById(input.userId, input.taskId);

    if (task === null) {
      throw new NotFoundError("Tarefa não encontrada.");
    }

    const updated = changeTaskStatus(task, input.status, this.deps.clock.now());
    await this.deps.tasks.save(updated);
    return updated;
  }
}
