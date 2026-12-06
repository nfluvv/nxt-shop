import { notFound } from "next/navigation"
import { requireAdmin } from "@/entities/user/server"
import { AdminProducts } from "@/widgets/admin-products"
import { Container } from "@/shared/client/ui"

type SearchParams = { q?: string; status?: string; page?: string }

export async function AdminProductsView({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  if (!(await requireAdmin())) notFound()

  const sp = await searchParams
  const status =
    sp.status === "active" || sp.status === "archived" ? sp.status : undefined
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1)

  return (
    <Container className="py-3">
      <AdminProducts
        initialQuery={sp.q ?? ""}
        initialStatus={status}
        initialPage={page}
      />
    </Container>
  )
}
