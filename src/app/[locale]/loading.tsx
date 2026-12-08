import { Container, Skeleton } from "@/shared/client/ui"

export default function Loading() {
  return (
    <Container
      aria-busy="true"
      aria-live="polite"
      className="flex flex-col gap-4 p-4"
    >
      <span className="sr-only">Загрузка…</span>

      <Skeleton className="h-36 w-full" />

      <div className="flex gap-2 overflow-hidden">
        <Skeleton className="h-8 w-20 shrink-0 rounded-full" />
        <Skeleton className="h-8 w-24 shrink-0 rounded-full" />
        <Skeleton className="h-8 w-20 shrink-0 rounded-full" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="aspect-4/5 w-full" />
            <Skeleton className="h-4 w-3/4 rounded-md" />
            <Skeleton className="h-4 w-1/2 rounded-md" />
          </div>
        ))}
      </div>
    </Container>
  )
}