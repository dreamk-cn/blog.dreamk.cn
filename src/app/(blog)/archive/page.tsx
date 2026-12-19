import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FieldHeading } from "@/components/layouts/blog/field-heading";
import { FieldPagination } from "@/components/layouts/blog/field-pagination";
import { AppLink } from "@/components/ui/app-link";
import { formatDate, toIsoString } from "@/lib/format-datetime";
import { buildCanonical } from "@/lib/seo";
import { postPath } from "@/lib/site-url";
import { listPublicArchivePage } from "@/services/post-service";

type Props = { searchParams: Promise<{ page?: string | string[] }> };
const pageSize = 20;
const archiveHref = (page: number) => page > 1 ? `/archive?page=${page}` : "/archive";

function parsePage(raw: string | string[] | undefined) {
  const page = typeof raw === "string" ? Number(raw) : 1;
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = parsePage((await searchParams).page);
  return {
    title: page > 1 ? `文章归档 · 第 ${page} 页` : "文章归档",
    description: "按年份回看梦刻的工程手记和技术实验。",
    alternates: buildCanonical(archiveHref(page)),
  };
}

export default async function ArchivePage({ searchParams }: Props) {
  const rawPage = (await searchParams).page;
  const page = parsePage(rawPage);
  const { posts, total, currentPage, totalPages } = await listPublicArchivePage({ page, pageSize });
  if (page !== currentPage || (rawPage !== undefined && (page === 1 || rawPage !== String(page)))) {
    redirect(archiveHref(currentPage));
  }
  const grouped = new Map<number | "undated", typeof posts>();
  for (const post of posts) {
    const year = post.publishedAt ? new Date(post.publishedAt).getFullYear() : "undated";
    const entries = grouped.get(year);
    if (entries) entries.push(post);
    else grouped.set(year, [post]);
  }

  return (
    <main className="field-shell field-page">
      <FieldHeading label="02 / THE TIMELINE" title="时间归档" description={`沿时间回看迭代过的想法。共 ${total} 篇手记。`}>
        <AppLink href="/posts" className="field-text-link">浏览文章列表 <span aria-hidden>↗</span></AppLink>
      </FieldHeading>
      {!posts.length && <p className="field-empty">还没有发布文章。</p>}
      {Array.from(grouped).map(([year, entries]) => (
        <section key={year} className="field-year" aria-labelledby={`archive-${year}`}>
          <h2 className="field-mono" id={`archive-${year}`}>{year === "undated" ? "未标日期" : year}<span aria-hidden>.</span></h2>
          <ul>
            {entries.map((post) => (
              <li key={post.id}>
                {post.publishedAt ? <time dateTime={toIsoString(post.publishedAt)} className="field-mono">{formatDate(post.publishedAt)}</time> : <span aria-hidden>—</span>}
                <AppLink href={postPath(post.slug)}>{post.title}<span aria-hidden>↗</span></AppLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <FieldPagination label="归档分页导航" page={currentPage} totalPages={totalPages} total={total} href={archiveHref} />
    </main>
  );
}
