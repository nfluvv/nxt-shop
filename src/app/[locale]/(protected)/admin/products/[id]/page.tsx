import { AdminProductFormView } from "@/views/admin-product-form"

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return <AdminProductFormView productId={(await params).id} />
}
