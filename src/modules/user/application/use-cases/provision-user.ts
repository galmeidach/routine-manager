import { DEFAULT_CATEGORY_NAMES } from "../../domain/default-categories";
import type { UserRepository } from "../../domain/repositories/user-repository";

export interface ProvisionUserInput {
  id: string;
  email: string;
}

export interface ProvisionUserOutput {
  created: boolean;
}

export class ProvisionUserUseCase {
  private readonly users: UserRepository;

  constructor(users: UserRepository) {
    this.users = users;
  }

  async execute(input: ProvisionUserInput): Promise<ProvisionUserOutput> {
    if (await this.users.exists(input.id)) {
      return { created: false };
    }

    const created = await this.users.saveNew({
      id: input.id,
      email: input.email,
      categories: DEFAULT_CATEGORY_NAMES,
    });

    return { created };
  }
}
