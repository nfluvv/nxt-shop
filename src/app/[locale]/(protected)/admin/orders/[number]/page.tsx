import { notFound } from "next/navigation"
import { AdminOrderView } from "@/views/admin-order"

export default async function Page({
  params,
}: {
  params: Promise<{ number: string }>
}) {
  const number = Number((await params).number)
  if (!Number.isInteger(number)) notFound()
  return <AdminOrderView number={number} />
}
