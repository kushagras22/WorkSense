import PageLoading from "@/components/page-loading";

export default function Loading() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
      <PageLoading text="Getting things ready…" variant="list" />
    </div>
  );
}
