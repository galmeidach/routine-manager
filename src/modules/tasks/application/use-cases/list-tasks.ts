import type {
  TaskFilter,
  TaskRepository,
} from "../../domain/repositories/task-repository";
import { isOverdue } from "../../domain/task";
import type { TaskView } from "../dto/task-view";
import type { Clock } from "../interfaces/ports";

export interface ListTasksInput {
  userId: string;
  filter?: TaskFilter;
}

export interface ListTasksDependencies {
  tasks: TaskRepository;
  clock: Clock;
}

export class ListTasksUseCase {
  private readonly deps: ListTasksDependencies;

  constructor(deps: ListTasksDependencies) {
    this.deps = deps;
  }

  async execute(input: ListTasksInput): Promise<TaskView[]> {
    const tasks = await this.deps.tasks.list(input.userId, input.filter);
    const today = this.deps.clock.today();

    return tasks.map((task) => ({
      ...task,
      isOverdue: isOverdue(task, today),
    }));
  }
}
