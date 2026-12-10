import { config } from "dotenv";

config({ path: ".env", quiet: true });
config({ path: ".env.test", override: true, quiet: true });

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error("DATABASE_URL ausente nos testes de integração.");
}

const database = new URL(url).pathname.replace("/", "");

if (!database.endsWith("_test")) {
  throw new Error(
    `Recusando rodar no banco "${database}": o nome deve terminar com _test.`,
  );
}
