import { AppLink } from "@/components/ui/app-link";
import { PostCard } from "@/components/post/post-card";
import { FieldHeading } from "@/components/layouts/blog/field-heading";
import { FieldPagination } from "@/components/layouts/blog/field-pagination";
import { listPublicPostsPage } from "@/services/post-service";

const PAGE_SIZE = 10;

export function readPostsKeyword(value?: string | string[]) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function buildPageHref(page: number, keyword?: string) {
  const query = new URLSearchParams();
  if (keyword) {
    query.set("keyword", keyword);
  }

  if (page <= 1)
    return `/posts${query.toString() ? `?${query.toString()}` : ""}`;
  const pagePath = `/posts/page/${page}`;
  return `${pagePath}${query.toString() ? `?${query.toString()}` : ""}`;
}

export async function renderPostsListPage(
  requestedPage: number,
  keyword?: string,
) {
  const normalizedKeyword = keyword?.trim() ?? "";
  const { posts, total, totalPages, currentPage } = await listPublicPostsPage({
    page: requestedPage,
    pageSize: PAGE_SIZE,
    keyword: normalizedKeyword,
  });

  return (
    <main className="field-shell field-page">
      <FieldHeading
        label={normalizedKeyword ? "QUICK FIND / 索引" : "01 / THE JOURNAL"}
        title={normalizedKeyword ? "搜索结果" : "文章列表"}
        description={normalizedKeyword ? `“${normalizedKeyword}” · 共 ${total} 篇结果` : `工程实践、技术笔记与折腾记录。共 ${total} 篇。`}
      />
      <div className="field-index-bar">
        <form action="/posts" role="search" className="field-index-search">
          <label htmlFor="post-index-keyword" className="sr-only">搜索文章</label>
          <input id="post-index-keyword" name="keyword" key={normalizedKeyword} defaultValue={normalizedKeyword} type="search" placeholder="查找文章…" />
          <button type="submit">搜索 <span aria-hidden>↗</span></button>
        </form>
        {normalizedKeyword ? <AppLink href="/posts" className="field-text-link">清除搜索 <span aria-hidden>×</span></AppLink>
          : <AppLink href="/archive" className="field-text-link">按时间归档 <span aria-hidden>↗</span></AppLink>}
      </div>
      {posts.length ? (
        <div className="field-post-list">
          {posts.map((post, index) => (
            <PostCard key={post.id} post={post} index={(currentPage - 1) * PAGE_SIZE + index + 1} />
          ))}
        </div>
      ) : <p className="field-empty">{normalizedKeyword ? "没有找到匹配文章，试试其他关键词。" : "还没有发布文章。"}</p>}
      <FieldPagination label="文章分页导航" page={currentPage} totalPages={totalPages} total={total} href={(page) => buildPageHref(page, normalizedKeyword)} />
    </main>
  );
}
