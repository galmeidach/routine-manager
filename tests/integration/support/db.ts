import { prisma } from "@/infrastructure/database/prisma";

export const USER_A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
export const USER_B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

export async function resetDatabase(): Promise<void> {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "User" CASCADE');
}

export async function createUser(id: string, email: string): Promise<void> {
  await prisma.user.create({ data: { id, email } });
}

export async function createCategory(
  userId: string,
  name: string,
): Promise<string> {
  const category = await prisma.category.create({ data: { userId, name } });
  return category.id;
}
