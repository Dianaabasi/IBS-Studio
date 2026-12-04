export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] p-4 sm:p-6 lg:p-8 lg:pl-72">
      <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
        {/* Greeting skeleton */}
        <div className="space-y-2">
          <div className="h-9 w-full max-w-64 rounded-xl bg-[#EAE3D5]" />
          <div className="h-4 w-full max-w-80 rounded-lg bg-[#EAE3D5]/80" />
        </div>

        {/* Daily verse skeleton */}
        <div className="rounded-2xl bg-white border border-black/6 p-5 sm:p-6 space-y-3">
          <div className="h-4 w-28 rounded-md bg-[#EAE3D5]" />
          <div className="h-5 w-full rounded-lg bg-[#EAE3D5]/70" />
          <div className="h-5 w-3/4 rounded-lg bg-[#EAE3D5]/70" />
        </div>

        {/* Continue card skeleton */}
        <div className="rounded-3xl bg-white border border-black/6 p-6 sm:p-8 space-y-4">
          <div className="h-4 w-40 rounded-md bg-[#EAE3D5]" />
          <div className="h-8 w-56 rounded-xl bg-[#EAE3D5]" />
          <div className="h-11 w-40 rounded-xl bg-[#EAE3D5]" />
        </div>

        {/* 3 stat tiles skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl bg-white border border-black/6 p-5 h-32 space-y-3"
            >
              <div className="h-3.5 w-24 rounded bg-[#EAE3D5]" />
              <div className="h-8 w-16 rounded-lg bg-[#EAE3D5]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
