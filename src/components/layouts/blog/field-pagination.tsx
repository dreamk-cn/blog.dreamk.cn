import { AppLink } from "@/components/ui/app-link";
import { buildPageNumbers } from "@/lib/pagination";

type FieldPaginationProps = {
  label: string;
  page: number;
  totalPages: number;
  total: number;
  href: (page: number) => string;
};

export function FieldPagination({ label, page, totalPages, total, href }: FieldPaginationProps) {
  if (totalPages <= 1) return null;
  const numbers = buildPageNumbers(page, totalPages);

  return (
    <nav aria-label={label} className="field-pagination field-mono">
      {page > 1 && <AppLink href={href(page - 1)} rel="prev">← 上一页</AppLink>}
      {numbers.map((item, index) => (
        <div key={item}>
          {index > 0 && item - numbers[index - 1] > 1 && <span aria-hidden>…</span>}
          <AppLink href={href(item)} aria-current={page === item ? "page" : undefined} aria-label={`第 ${item} 页`}>{item}</AppLink>
        </div>
      ))}
      {page < totalPages && <AppLink href={href(page + 1)} rel="next">下一页 →</AppLink>}
      <span className="field-pagination__count">{page} / {totalPages} 页 · {total} 篇</span>
    </nav>
  );
}
