import { Skeleton } from "@/components/admin/ui/primitives";

export type AdminSkeletonVariant = "overview" | "table" | "editor" | "media" | "form";

export function AdminSectionSkeleton({
  variant = "table",
}: {
  variant?: AdminSkeletonVariant;
}) {
  return (
    <div className="space-y-6" role="status" aria-label="Loading admin section" aria-busy="true">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80 max-w-[70vw]" />
        </div>
        {(variant === "table" || variant === "editor") && (
          <Skeleton className="h-10 w-36 shrink-0 rounded-xl" />
        )}
      </div>

      {variant === "overview" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-28 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <Skeleton className="h-80 rounded-2xl xl:col-span-2" />
            <Skeleton className="h-80 rounded-2xl" />
          </div>
        </>
      )}

      {variant === "table" && (
        <>
          <Skeleton className="h-16 rounded-2xl" />
          <div className="rounded-2xl border border-[#E5DDEE] bg-white p-5 space-y-3">
            <Skeleton className="h-10 rounded-lg" />
            {[1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="h-12 rounded-lg" />
            ))}
          </div>
        </>
      )}

      {variant === "editor" && (
        <div className="rounded-2xl border border-[#E5DDEE] bg-white p-5 space-y-4">
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-[420px] rounded-xl" />
        </div>
      )}

      {variant === "media" && (
        <>
          <Skeleton className="h-16 rounded-2xl" />
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
              <Skeleton key={item} className="aspect-square rounded-2xl" />
            ))}
          </div>
        </>
      )}

      {variant === "form" && (
        <div className="rounded-2xl border border-[#E5DDEE] bg-white p-6 space-y-5">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 rounded-lg" />
            </div>
          ))}
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>
      )}
    </div>
  );
}
