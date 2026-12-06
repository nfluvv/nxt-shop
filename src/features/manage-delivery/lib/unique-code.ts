import "server-only"

import { prisma } from "@/shared/server/db/prisma"
import { slugify } from "@/shared/client/lib/slugify"

export async function uniqueCode(name: string) {
  const base = slugify(name, "delivery")

  for (let n = 1; n < 50; n++) {
    const code = n === 1 ? base : `${base}-${n}`
    const exists = await prisma.deliveryMethod.findUnique({
      where: { code },
      select: { id: true },
    })
    if (!exists) return code
  }
  return `${base}-${Date.now()}`
}
