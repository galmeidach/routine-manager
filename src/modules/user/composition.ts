import { ProvisionUserUseCase } from "./application/use-cases/provision-user";
import { PrismaUserRepository } from "./infrastructure/repositories/prisma-user-repository";

const provisionUserUseCase = new ProvisionUserUseCase(
  new PrismaUserRepository(),
);

export async function provisionUser(user: {
  id: string;
  email: string | null;
}) {
  if (!user.email) {
    throw new Error("Usuário autenticado sem e-mail");
  }
  return provisionUserUseCase.execute({ id: user.id, email: user.email });
}
