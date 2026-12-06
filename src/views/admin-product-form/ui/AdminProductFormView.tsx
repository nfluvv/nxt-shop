import Link from "next/link"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ChevronLeft } from "lucide-react"
import { requireAdmin } from "@/entities/user/server"
import { getAdminProduct } from "@/entities/product/server"
import { getCategoryOptions } from "@/entities/category/server"
import { ProductForm, toFormValues } from "@/features/manage-product"
import { Container } from "@/shared/client/ui"

export async function AdminProductFormView({
  productId,
}: {
  productId?: string
}) {
  if (!(await requireAdmin())) notFound()

  const t = await getTranslations("adminProducts")

  const [categories, product] = await Promise.all([
    getCategoryOptions(),
    productId ? getAdminProduct(productId) : null,
  ])
  if (productId && !product) notFound()

  return (
    <Container className="flex flex-col gap-4 py-3">
      <Link
        href="/admin/products"
        className="flex items-center text-sm text-muted-foreground active:opacity-70"
      >
        <ChevronLeft className="h-4 w-4" />
        {t("back")}
      </Link>

      <h2 className="text-2xl font-black">
        {product ? t("editTitle") : t("createTitle")}
      </h2>

      <ProductForm
        productId={productId}
        defaultValues={product ? toFormValues(product) : undefined}
        categories={categories}
      />
    </Container>
  )
}
