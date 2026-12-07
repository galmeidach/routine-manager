import { prisma } from "@/infrastructure/database/prisma";
import type { CategoryOwnership } from "../../application/interfaces/ports";

export class PrismaCategoryOwnership implements CategoryOwnership {
  async belongsToUser(userId: string, categoryId: string): Promise<boolean> {
    const count = await prisma.category.count({
      where: { id: categoryId, userId },
    });
    return count > 0;
  }
}
