import "server-only"

import { prisma } from "@/shared/server/db/prisma"

export const getAdminBanners = () =>
  prisma.banner.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }, { id: "asc" }],
    select: {
      id: true,
      imageUrl: true,
      title: true,
      link: true,
      isActive: true,
    },
  })
