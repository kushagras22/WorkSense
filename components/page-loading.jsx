import { LogoMark } from "./logo";
import { Skeleton } from "./ui/skeleton";

// Appears the moment a link is clicked, while the server prepares the page
export default function PageLoading({ text, variant = "cards" }) {
  return (
    <div role="status" className="fade-in space-y-8">
      <div className="flex items-center gap-3">
        <LogoMark animated className="size-10" />
        <p className="font-medium text-muted-foreground">{text}</p>
      </div>
      {variant === "cards" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-80" />
        </>
      )}
      {variant === "split" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <Skeleton className="h-12" />
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
          <Skeleton className="hidden h-[36rem] lg:block" />
        </div>
      )}
      {variant === "list" && (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      )}
    </div>
  );
}
