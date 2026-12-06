import { notFound } from "next/navigation"
import { requireAdmin } from "@/entities/user/server"
import { getAdminCategories } from "@/entities/category/server"
import { groupCategories } from "@/entities/category"
import { AdminCategories } from "@/widgets/admin-categories"
import { Container } from "@/shared/client/ui"

export async function AdminCategoriesView() {
  if (!(await requireAdmin())) notFound()

  return (
    <main className="py-3">
      <Container>
        <AdminCategories tree={groupCategories(await getAdminCategories())} />
      </Container>
    </main>
  )
}
