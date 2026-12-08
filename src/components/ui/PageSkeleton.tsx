export function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Loading page" role="status">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="card h-32 p-5">
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="mt-4 h-6 w-32 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="mt-3 h-2.5 w-40 rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card h-80 p-5 lg:col-span-2">
          <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mt-2 h-2.5 w-56 rounded bg-slate-100 dark:bg-slate-800" />
          <div className="mt-8 flex h-52 items-end gap-4 px-2">
            {[65, 45, 80, 55, 90, 70].map((height, index) => (
              <div key={index} className="flex flex-1 items-end gap-1.5">
                <div
                  className="w-full rounded-t bg-slate-100 dark:bg-slate-800"
                  style={{ height: `${height}%` }}
                />
                <div
                  className="w-full rounded-t bg-slate-200 dark:bg-slate-700"
                  style={{ height: `${Math.max(30, height - 25)}%` }}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="card h-80 p-5">
          <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mx-auto mt-8 h-36 w-36 rounded-full border-[18px] border-slate-100 dark:border-slate-800" />
          <div className="mt-6 space-y-2">
            <div className="h-2.5 w-full rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-2.5 w-3/4 rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        </div>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  )
}
