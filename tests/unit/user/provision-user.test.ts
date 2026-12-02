import { describe, expect, it } from "vitest";
import { ProvisionUserUseCase } from "@/modules/user/application/use-cases/provision-user";
import { DEFAULT_CATEGORY_NAMES } from "@/modules/user/domain/default-categories";
import type {
  NewUser,
  UserRepository,
} from "@/modules/user/domain/repositories/user-repository";

class InMemoryUserRepository implements UserRepository {
  readonly saved = new Map<string, NewUser>();
  saveCalls = 0;

  async exists(id: string): Promise<boolean> {
    return this.saved.has(id);
  }

  async saveNew(user: NewUser): Promise<boolean> {
    this.saveCalls += 1;
    if (this.saved.has(user.id)) {
      return false;
    }
    this.saved.set(user.id, user);
    return true;
  }
}

const input = { id: "user-1", email: "ana@example.com" };

describe("ProvisionUserUseCase", () => {
  it("cria o usuário com as categorias padrão quando ele não existe", async () => {
    const repository = new InMemoryUserRepository();
    const useCase = new ProvisionUserUseCase(repository);

    const result = await useCase.execute(input);

    expect(result).toEqual({ created: true });
    expect(repository.saved.get("user-1")?.categories).toEqual(
      DEFAULT_CATEGORY_NAMES,
    );
  });

  it("é idempotente: a segunda execução não cria nada", async () => {
    const repository = new InMemoryUserRepository();
    const useCase = new ProvisionUserUseCase(repository);

    await useCase.execute(input);
    const second = await useCase.execute(input);

    expect(second).toEqual({ created: false });
    expect(repository.saved.size).toBe(1);
  });

  it("não tenta salvar quando o usuário já existe", async () => {
    const repository = new InMemoryUserRepository();
    await repository.saveNew({ ...input, categories: [] });
    repository.saveCalls = 0;

    const result = await new ProvisionUserUseCase(repository).execute(input);

    expect(result).toEqual({ created: false });
    expect(repository.saveCalls).toBe(0);
  });

  it("respeita a corrida: outra requisição criou o usuário entre a checagem e o salvamento", async () => {
    const repository: UserRepository = {
      exists: async () => false,
      saveNew: async () => false,
    };

    const result = await new ProvisionUserUseCase(repository).execute(input);

    expect(result).toEqual({ created: false });
  });
});
