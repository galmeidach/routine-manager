import { prisma } from "@/infrastructure/database/prisma";
import type {
  NewUser,
  UserRepository,
} from "../../domain/repositories/user-repository";

export class PrismaUserRepository implements UserRepository {
  async exists(id: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    return user !== null;
  }

  async saveNew(user: NewUser): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      const inserted = await tx.user.createMany({
        data: [{ id: user.id, email: user.email }],
        skipDuplicates: true,
      });

      if (inserted.count === 0) {
        return false;
      }

      await tx.userSettings.create({ data: { userId: user.id } });
      await tx.category.createMany({
        data: user.categories.map((name) => ({ userId: user.id, name })),
        skipDuplicates: true,
      });

      return true;
    });
  }
}
