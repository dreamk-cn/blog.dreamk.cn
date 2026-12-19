import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { AppLink } from "@/components/ui/app-link";
import { ArticleMarkdown } from "@/components/post/article-markdown";
import { PostCoverGallery } from "@/components/post/post-cover-gallery";
import { formatDateTime, toIsoString } from "@/lib/format-datetime";
import { postPath, categoryPath, tagPath } from "@/lib/site-url";
import { getCoverUrls } from "@/lib/post-cover";
import { PostComments } from "@/components/post/comment";
import {
  MobilePostToc,
  PostViewTracker,
} from "@/components/post/mobile-post-toc";
import { PostTocActiveProvider } from "@/components/post/post-toc-active-context";
import { PostTableOfContents } from "@/components/post/post-table-of-contents";
import {
  estimateArticleCharCount,
  extractMarkdownToc,
} from "@/lib/markdown-toc";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildCanonical,
  buildPostMetaKeywords,
  getMetadataBase,
  normalizeMetaDescription,
  stringifyJsonLd,
} from "@/lib/seo";
import {
  countApprovedCommentsByPostSlug,
  listApprovedCommentsBySlug,
} from "@/services/comment-service";
import { getPublishedPostBySlugCached } from "@/services/post-service";

const POST_COMMENT_ROOT_PAGE_SIZE = 20;
const POST_COMMENT_REPLY_PAGE_SIZE = 5;
type PageProps = {
  params: Promise<{ slug: string }>;
};

function buildPostDescription(
  post: NonNullable<Awaited<ReturnType<typeof getPublishedPostBySlugCached>>>,
) {
  if (post.excerpt?.trim()) {
    return normalizeMetaDescription(post.excerpt);
  }

  const parts = [
    post.title,
    post.category?.name ? `分类：${post.category.name}` : null,
    `作者：${post.user?.name?.trim() || siteConfig.name}`,
  ].filter(Boolean);

  return normalizeMetaDescription(parts.join("，"));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlugCached(slug);

  if (!post) {
    notFound();
  }

  const coverUrls = getCoverUrls(post.coverMedia);
  const keywords = buildPostMetaKeywords({
    tagNames: post.tags.map((tag) => tag.name),
    categoryName: post.category?.name,
  });

  return {
    title: post.title,
    description: buildPostDescription(post),
    alternates: buildCanonical(postPath(post.slug)),
    keywords,
    ...(coverUrls.length > 0
      ? {
          openGraph: {
            images: coverUrls.map((cover) => ({
              url: cover.startsWith("http")
                ? cover
                : new URL(cover, getMetadataBase()).toString(),
            })),
          },
        }
      : {}),
  };
}

export default async function PostDetail({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPublishedPostBySlugCached(slug);

  if (!post) {
    notFound();
  }

  const [commentBundle, totalApprovedCommentCount] = await Promise.all([
    listApprovedCommentsBySlug(slug, {
      rootSkip: 0,
      rootTake: POST_COMMENT_ROOT_PAGE_SIZE,
      replySkip: 0,
      replyTake: POST_COMMENT_REPLY_PAGE_SIZE,
    }),
    countApprovedCommentsByPostSlug(slug),
  ]);
  const { comments, totalRootCount } = commentBundle;

  const content = post.content || "";
  const toc = extractMarkdownToc(content);
  const hasToc = toc.length > 0;
  const charCount = estimateArticleCharCount(content);
  const published = post.publishedAt ?? post.createdAt;
  const authorName = post.user?.name?.trim() || siteConfig.name;
  const description = buildPostDescription(post);
  const coverUrls = getCoverUrls(post.coverMedia);
  const articleJsonLd = buildArticleJsonLd({
    title: post.title,
    description,
    path: postPath(post.slug),
    authorName,
    publishedAt: published,
    modifiedAt: post.updatedAt ?? published,
    categoryName: post.category?.name,
    coverUrls,
    tags: post.tags.map((tag) => tag.name),
  });
  const breadcrumbItems = [
    { name: "首页", path: "/" },
    { name: "文章", path: "/posts" },
    ...(post.category
      ? [{ name: post.category.name, path: categoryPath(post.category.slug) }]
      : []),
    { name: post.title, path: postPath(post.slug) },
  ];
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(breadcrumbItems);

  return (
    <main className="field-shell field-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: stringifyJsonLd(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: stringifyJsonLd(breadcrumbJsonLd) }}
      />
      <PostTocActiveProvider items={toc}>
        <PostViewTracker slug={slug} />
        {hasToc && <MobilePostToc items={toc} />}
        <div className={`field-reading${hasToc ? " field-reading--toc" : ""}`}>
          <div className="field-reading__main">
            <article>
              <header className="field-article-header">
                <nav aria-label="文章路径" className="field-kicker field-article-header__trail">
                  <AppLink href="/posts"><span aria-hidden>←</span> THE JOURNAL / 文章</AppLink>
                  {post.category && <AppLink href={categoryPath(post.category.slug)}>{post.category.name} <span aria-hidden>↗</span></AppLink>}
                </nav>
                <h1>{post.title}</h1>
                {post.excerpt?.trim() && <p className="field-article-header__dek">{post.excerpt}</p>}
                <div className="field-post__meta field-mono">
                  <time dateTime={toIsoString(published)}>{formatDateTime(published)}</time>
                  <span>{authorName}</span>
                  <span>{charCount} 字</span>
                  <span>{post.viewCount} 浏览</span>
                  <a href="#comments">{totalApprovedCommentCount} 条评论 ↓</a>
                </div>
              </header>
              {coverUrls.length > 0 && <PostCoverGallery coverMedia={post.coverMedia} alt={post.title} variant="hero" priority />}
              <div className="field-article-body"><ArticleMarkdown content={content} /></div>
              {post.tags.length > 0 && <footer className="field-article-tags field-mono" aria-label="文章标签">
                {post.tags.map((tag) => <AppLink key={tag.id} href={tagPath(tag.slug)}>#{tag.name}</AppLink>)}
              </footer>}
            </article>
              <PostComments
                key={slug}
                slug={slug}
                rootPageSize={POST_COMMENT_ROOT_PAGE_SIZE}
                replyPageSize={POST_COMMENT_REPLY_PAGE_SIZE}
                initialTotalRootCount={totalRootCount}
                totalApprovedCommentCount={totalApprovedCommentCount}
                initialComments={comments.map((comment) => ({
                  id: comment.id,
                  content: comment.content,
                  parentId: comment.parentId,
                  createdAt: toIsoString(comment.createdAt),
                  user: comment.user,
                  replyTo: comment.replyTo,
                  totalReplyCount: comment.totalReplyCount,
                  replies: comment.replies.map((reply) => ({
                    id: reply.id,
                    content: reply.content,
                    parentId: reply.parentId,
                    createdAt: toIsoString(reply.createdAt),
                    user: reply.user,
                    replyTo: reply.replyTo,
                    replies: [],
                  })),
                }))}
              />
          </div>

          {hasToc && <aside className="field-reading__toc">
            <h2 className="field-kicker">ON THIS PAGE / 目录</h2>
            <PostTableOfContents items={toc} />
          </aside>}
        </div>
      </PostTocActiveProvider>
    </main>
  );
}
