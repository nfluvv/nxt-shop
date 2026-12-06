import { NextResponse } from "next/server"
import { z } from "zod"
import { requireAdmin } from "@/entities/user/server"
import { getAdminOrders } from "@/entities/order/server"
import { ORDER_STATUSES } from "@/entities/order"

const querySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
})

export async function GET(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 })
  }

  const sp = new URL(req.url).searchParams
  const { status, page } = querySchema.parse({
    status: sp.get("status") ?? undefined,
    page: sp.get("page") ?? undefined,
  })

  return NextResponse.json(await getAdminOrders({ status, page }))
}
