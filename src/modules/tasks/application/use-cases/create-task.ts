import { NotFoundError } from "@/shared/errors/not-found-error";
import type { TaskRepository } from "../../domain/repositories/task-repository";
import { createTask, type CreateTaskInput, type Task } from "../../domain/task";
import type {
  CategoryOwnership,
  Clock,
  IdGenerator,
} from "../interfaces/ports";

export interface CreateTaskDependencies {
  tasks: TaskRepository;
  categories: CategoryOwnership;
  clock: Clock;
  ids: IdGenerator;
}

export class CreateTaskUseCase {
  private readonly deps: CreateTaskDependencies;

  constructor(deps: CreateTaskDependencies) {
    this.deps = deps;
  }

  async execute(input: CreateTaskInput): Promise<Task> {
    const task = createTask(input, {
      id: this.deps.ids.generate(),
      now: this.deps.clock.now(),
    });

    if (task.categoryId !== null) {
      const owned = await this.deps.categories.belongsToUser(
        task.userId,
        task.categoryId,
      );
      if (!owned) {
        throw new NotFoundError("Categoria não encontrada.");
      }
    }

    await this.deps.tasks.save(task);
    return task;
  }
}
