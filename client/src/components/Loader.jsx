export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse">
          <div className="aspect-[3/4] w-full bg-[#EDE8E0]" />
          <div className="mt-3.5 space-y-2">
            <div className="h-3 w-1/3 bg-[#E5E2DC]" />
            <div className="h-4 w-4/5 bg-[#E5E2DC]" />
            <div className="h-4 w-1/4 bg-[#E5E2DC]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageLoader({ label = 'Loading VYBORA...' }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 text-[#6B665F]">
      <div className="w-7 h-7 border-2 border-[#D9CFC1] border-t-[#111111] rounded-full animate-spin" />
      <p className="text-xs uppercase tracking-[0.18em]">{label}</p>
    </div>
  );
}
