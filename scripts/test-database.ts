import "dotenv/config";
import { randomUUID } from "node:crypto";
import { prisma } from "../src/infrastructure/database/prisma";

async function main() {
  const user = await prisma.user.create({
    data: { id: randomUUID(), email: `teste-${Date.now()}@example.com` },
  });
  console.log("Criado:", user.id);

  const found = await prisma.user.findUnique({ where: { id: user.id } });
  console.log("Lido:", found?.email);

  await prisma.user.delete({ where: { id: user.id } });
  console.log("Removido. Conexão OK.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
