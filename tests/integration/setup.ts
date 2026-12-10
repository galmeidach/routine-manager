import "./support/load-test-env";
import { afterAll } from "vitest";
import { prisma } from "@/infrastructure/database/prisma";

afterAll(async () => {
  await prisma.$disconnect();
});
