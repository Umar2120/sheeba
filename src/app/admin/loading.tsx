export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-cream p-6 sm:p-10" aria-label="Loading admin workspace" aria-busy="true">
      <div className="mx-auto max-w-7xl animate-pulse space-y-8">
        <div className="h-9 w-56 rounded-lg bg-primary/10" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => <div key={item} className="h-32 rounded-2xl border border-border bg-white" />)}
        </div>
        <div className="h-72 rounded-2xl border border-border bg-white" />
      </div>
    </div>
  );
}
