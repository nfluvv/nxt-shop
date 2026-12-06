import "server-only"

import { prisma } from "@/shared/server/db/prisma"

export async function isLastActive(id: string) {
  const others = await prisma.deliveryMethod.count({
    where: { isActive: true, id: { not: id } },
  })
  return others === 0
}
