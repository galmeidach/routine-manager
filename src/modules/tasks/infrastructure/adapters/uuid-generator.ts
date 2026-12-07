import { randomUUID } from "node:crypto";
import type { IdGenerator } from "../../application/interfaces/ports";

export class UuidGenerator implements IdGenerator {
  generate(): string {
    return randomUUID();
  }
}
