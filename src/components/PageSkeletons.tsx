const BAR = 'rounded bg-line';

function CardSkeleton() {
  return (
    <div className="flex h-[520px] flex-col rounded-xl border border-line/70 bg-paper p-[18px]">
      <div className="aspect-[277/183] w-full rounded-md bg-line/70" />
      <div className={`mt-4 h-3 w-1/3 ${BAR}`} />
      <div className={`mt-4 h-6 w-2/3 ${BAR}`} />
      <div className={`mt-4 h-3 w-full ${BAR}`} />
      <div className={`mt-2 h-3 w-4/5 ${BAR}`} />
      <div className={`mt-4 h-3 w-1/4 ${BAR}`} />
      <div className="mt-auto h-[39px] w-full rounded-md bg-line" />
    </div>
  );
}

/** Holds the shop's layout while its code downloads. */
export function ShopSkeleton() {
  return (
    <div className="on-light min-h-screen bg-ivory" role="status">
      <span className="sr-only">Loading perfumes</span>
      <div className="page-shell pt-8 pb-20 motion-safe:animate-pulse lg:pt-12">
        <div className={`h-3 w-24 ${BAR}`} />
        <div className="mt-6 border-b border-line pb-8">
          <div className={`h-3 w-28 ${BAR}`} />
          <div className={`mt-5 h-12 w-72 max-w-full ${BAR}`} />
          <div className={`mt-5 h-3 w-96 max-w-full ${BAR}`} />
        </div>
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[272px_minmax(0,1fr)] xl:gap-14">
          <div className="space-y-5 max-lg:hidden">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className={`h-9 w-full ${BAR}`} />
            ))}
          </div>
          <div>
            <div className="h-10 w-40 rounded-full bg-line" />
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <CardSkeleton key={idx} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Holds a perfume page's layout while its code downloads. */
export function ProductSkeleton() {
  return (
    <div className="on-light min-h-screen bg-ivory" role="status">
      <span className="sr-only">Loading perfume</span>
      <div className="page-shell pt-6 pb-20 motion-safe:animate-pulse lg:pt-8">
        <div className={`h-3 w-48 ${BAR}`} />
        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col-reverse gap-4 lg:col-span-7 lg:flex-row">
            <div className="flex gap-3 lg:flex-col">
              <div className="h-[76px] w-[68px] rounded-lg bg-line" />
              <div className="h-[76px] w-[68px] rounded-lg bg-line" />
            </div>
            <div className="aspect-[4/5] flex-1 rounded-2xl bg-line/70 sm:aspect-square" />
          </div>
          <div className="lg:col-span-5">
            <div className={`h-3 w-24 ${BAR}`} />
            <div className={`mt-5 h-12 w-4/5 ${BAR}`} />
            <div className={`mt-4 h-3 w-1/2 ${BAR}`} />
            <div className={`mt-7 h-7 w-36 ${BAR}`} />
            <div className="mt-7 space-y-2.5 border-t border-line pt-6">
              <div className={`h-3 w-full ${BAR}`} />
              <div className={`h-3 w-11/12 ${BAR}`} />
              <div className={`h-3 w-3/5 ${BAR}`} />
            </div>
            <div className="mt-9 flex gap-2">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="h-11 w-20 rounded-md bg-line" />
              ))}
            </div>
            <div className="mt-9 h-12 w-full rounded-md bg-line" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Holds the order tracking page's layout while its code downloads. */
export function TrackSkeleton() {
  return (
    <div className="on-light min-h-screen bg-ivory" role="status">
      <span className="sr-only">Loading order tracking</span>
      <div className="page-shell pt-8 pb-20 motion-safe:animate-pulse lg:pt-12">
        <div className={`h-3 w-36 ${BAR}`} />
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className={`h-3 w-24 ${BAR}`} />
            <div className={`mt-5 h-12 w-80 max-w-full ${BAR}`} />
            <div className="mt-12 max-w-md space-y-8">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="h-12 w-full rounded-md bg-line" />
              ))}
            </div>
          </div>
          <div className="h-[440px] rounded-2xl bg-line/70 lg:col-span-7" />
        </div>
      </div>
    </div>
  );
}
