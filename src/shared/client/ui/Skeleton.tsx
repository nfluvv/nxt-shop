import { cn } from "@/shared/client/lib/utils" 

export function Skeleton({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-2xl bg-secondary/60", className)}
      {...props}
    />
  )
}