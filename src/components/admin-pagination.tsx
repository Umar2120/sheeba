import Link from "next/link";

export default function AdminPagination({
  pathname,
  page,
  pageCount,
  params,
}: {
  pathname: string;
  page: number;
  pageCount: number;
  params: Record<string, string>;
}) {
  if (pageCount <= 1) return null;

  function pageHref(targetPage: number) {
    const query = new URLSearchParams(params);
    query.set("page", String(targetPage));
    return `${pathname}?${query.toString()}`;
  }

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between border-t border-border px-4 py-4 text-sm">
      <span className="text-text-light">Page {page} of {pageCount}</span>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link className="rounded-lg border border-border px-3 py-2 font-medium hover:border-primary hover:text-primary" href={pageHref(page - 1)}>
            Previous
          </Link>
        ) : (
          <span aria-disabled="true" className="rounded-lg border border-border/60 px-3 py-2 text-text-light/60">Previous</span>
        )}
        {page < pageCount ? (
          <Link className="rounded-lg border border-border px-3 py-2 font-medium hover:border-primary hover:text-primary" href={pageHref(page + 1)}>
            Next
          </Link>
        ) : (
          <span aria-disabled="true" className="rounded-lg border border-border/60 px-3 py-2 text-text-light/60">Next</span>
        )}
      </div>
    </nav>
  );
}
