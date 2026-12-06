import { notFound } from "next/navigation"
import { OrderView } from "@/views/user-order"

export default async function Page({
  params,
}: {
  params: Promise<{ number: string }>
}) {
  const number = Number((await params).number)
  if (!Number.isInteger(number)) notFound()

  return <OrderView number={number} />
}
