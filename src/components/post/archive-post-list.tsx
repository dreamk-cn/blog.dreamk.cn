import { AppLink } from "@/components/ui/app-link";
import { PostCard } from "@/components/post/post-card";
import { FieldHeading } from "@/components/layouts/blog/field-heading";
import { FieldPagination } from "@/components/layouts/blog/field-pagination";
import { ARCHIVE_PAGE_SIZE } from "@/lib/taxonomy";
import { buildBreadcrumbJsonLd, buildCollectionPageJsonLd, stringifyJsonLd } from "@/lib/seo";
import { postPath } from "@/lib/site-url";
import type { Post, Tag } from "@/generated/prisma";
import type { CoverMediaItem } from "@/lib/post-cover";

type ArchivePost = Post & {
  tags: Tag[];
  coverMedia?: CoverMediaItem[];
};

type ArchivePostListProps = {
  title: string;
  total: number;
  posts: ArchivePost[];
  emptyMessage: string;
  paginationAriaLabel: string;
  currentPage: number;
  totalPages: number;
  buildPageHref: (page: number) => string;
  seo?: {
    breadcrumbItems: Array<{ name: string; path: string }>;
    collectionDescription: string;
    listPath: string;
  };
};

export function ArchivePostList({
  title,
  total,
  posts,
  emptyMessage,
  paginationAriaLabel,
  currentPage,
  totalPages,
  buildPageHref,
  seo,
}: ArchivePostListProps) {
  const parent = seo?.breadcrumbItems[1];

  return (
    <main className="field-shell field-page">
      {seo && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: stringifyJsonLd(buildBreadcrumbJsonLd(seo.breadcrumbItems)),
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: stringifyJsonLd(
                buildCollectionPageJsonLd({
                  name: title,
                  description: seo.collectionDescription,
                  path: seo.listPath,
                  items: posts.map((post) => ({
                    name: post.title,
                    path: postPath(post.slug),
                  })),
                }),
              ),
            }}
          />
        </>
      )}
      <FieldHeading label="02 / THE INDEX" title={title} description={`共 ${total} 篇文章`}>
        {parent && <AppLink className="field-text-link" href={parent.path}><span aria-hidden>←</span> 返回{parent.name}</AppLink>}
      </FieldHeading>
      {posts.length ? (
        <div className="field-post-list">
          {posts.map((post, index) => <PostCard key={post.id} post={post} index={(currentPage - 1) * ARCHIVE_PAGE_SIZE + index + 1} />)}
        </div>
      ) : <p className="field-empty">{emptyMessage}</p>}
      <FieldPagination label={paginationAriaLabel} page={currentPage} totalPages={totalPages} total={total} href={buildPageHref} />
    </main>
  );
}
