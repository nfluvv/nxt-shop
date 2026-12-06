import { notFound } from "next/navigation"
import { requireAdmin } from "@/entities/user/server"
import { ORDER_STATUSES } from "@/entities/order"
import { AdminOrders } from "@/widgets/admin-orders"
import { Container } from "@/shared/client/ui"

type SearchParams = { status?: string; page?: string }

export async function AdminOrdersView({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  if (!(await requireAdmin())) notFound()

  const sp = await searchParams
  const status = ORDER_STATUSES.find((s) => s === sp.status)
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1)

  return (
    <Container className="py-3">
      <AdminOrders initialStatus={status} initialPage={page} />
    </Container>
  )
}
