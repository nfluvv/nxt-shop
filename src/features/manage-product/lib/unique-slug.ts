import "server-only";
import { prisma } from "@/shared/server/db/prisma";
import { slugify } from "@/shared/client/lib/slugify";

export async function generateUniqueProductSlug(title: string) {
  const base = slugify(title);
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const exists = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!exists) return slug;
  }
  return `${base}-${Date.now()}`;
}