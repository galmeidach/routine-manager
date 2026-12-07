import type { Task } from "../../domain/task";

export interface TaskView extends Task {
  isOverdue: boolean;
}
