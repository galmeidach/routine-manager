import { APP_TIME_ZONE } from "@/config/app";
import { ChangeTaskStatusUseCase } from "./application/use-cases/change-task-status";
import { CreateTaskUseCase } from "./application/use-cases/create-task";
import { ListTasksUseCase } from "./application/use-cases/list-tasks";
import { PrismaCategoryOwnership } from "./infrastructure/adapters/prisma-category-ownership";
import { SystemClock } from "./infrastructure/adapters/system-clock";
import { UuidGenerator } from "./infrastructure/adapters/uuid-generator";
import { PrismaTaskRepository } from "./infrastructure/repositories/prisma-task-repository";

const tasks = new PrismaTaskRepository();
const clock = new SystemClock(APP_TIME_ZONE);

export const taskUseCases = {
  create: new CreateTaskUseCase({
    tasks,
    categories: new PrismaCategoryOwnership(),
    clock,
    ids: new UuidGenerator(),
  }),
  changeStatus: new ChangeTaskStatusUseCase({ tasks, clock }),
  list: new ListTasksUseCase({ tasks, clock }),
};
