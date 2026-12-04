// Shown while a page's server data (database queries) is still loading, for every route.
export default function Loading() {
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center gap-3 text-[#3F4947]">
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-teal-700 border-t-transparent motion-reduce:animate-none"
      />
      <span className="text-base">กำลังโหลด...</span>
    </div>
  );
}
