import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { PrismaCategoryOwnership } from "@/modules/tasks/infrastructure/adapters/prisma-category-ownership";
import {
  createCategory,
  createUser,
  resetDatabase,
  USER_A,
  USER_B,
} from "../support/db";

const ownership = new PrismaCategoryOwnership();

beforeEach(async () => {
  await resetDatabase();
  await createUser(USER_A, "a@example.com");
  await createUser(USER_B, "b@example.com");
});

describe("PrismaCategoryOwnership", () => {
  it("confirma a categoria do próprio usuário", async () => {
    const categoryId = await createCategory(USER_A, "Estudos");

    expect(await ownership.belongsToUser(USER_A, categoryId)).toBe(true);
  });

  it("nega a categoria de outro usuário", async () => {
    const categoryId = await createCategory(USER_A, "Estudos");

    expect(await ownership.belongsToUser(USER_B, categoryId)).toBe(false);
  });

  it("nega uma categoria que não existe", async () => {
    expect(await ownership.belongsToUser(USER_A, randomUUID())).toBe(false);
  });
});
