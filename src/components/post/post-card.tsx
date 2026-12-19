import { PostCover } from "@/components/post/post-cover";
import { AppLink } from "@/components/ui/app-link";
import { getPrimaryCoverUrl, type CoverMediaItem } from "@/lib/post-cover";
import { formatDate, toIsoString } from "@/lib/format-datetime";
import { postPath, tagPath, categoryPath } from "@/lib/site-url";
import { stripMarkdownPreview } from "@/lib/strip-markdown-preview";
import type { Category, Post, Tag } from "@/generated/prisma";

type PostWithTags = Post & {
  tags: Tag[];
  category?: Category | null;
  coverMedia?: CoverMediaItem[];
};

export function PostCard({ post, index, lead = false, heading: Heading = "h2" }: { post: PostWithTags; index: number; lead?: boolean; heading?: "h2" | "h3" }) {
  const postHref = postPath(post.slug);
  const cover = getPrimaryCoverUrl(post.coverMedia);
  const date = post.publishedAt ?? post.createdAt;
  const summary = post.excerpt?.trim() || (post.content ? stripMarkdownPreview(post.content) : "");

  return (
    <article className={`field-post${lead ? " field-post--lead" : ""}`}>
      <div className="field-post__number field-mono" aria-hidden>{String(index).padStart(2, "0")}.</div>
      <div className="field-post__main">
        <div className="field-post__meta field-mono">
          <time dateTime={toIsoString(date)}>{formatDate(date)}</time>
          {post.category && <AppLink href={categoryPath(post.category.slug)}>{post.category.name}</AppLink>}
          {post.featured && <span className="field-post__featured">精选</span>}
        </div>
        <Heading className="field-post__title"><AppLink href={postHref}>{post.title}<span aria-hidden className="field-post__arrow">↗</span></AppLink></Heading>
        {summary && <p className="field-post__summary">{summary}</p>}
        <div className="field-post__tags field-mono">
          {post.tags.slice(0, 3).map((tag) => <AppLink href={tagPath(tag.slug)} key={tag.id}>#{tag.name}</AppLink>)}
          <span>{post.viewCount} 浏览</span>
        </div>
      </div>
      {lead && (
        <div className="field-post__visual" aria-hidden>
          {cover ? <PostCover coverUrl={cover} alt="" variant="card" className="field-post__cover" /> : <span className="field-mono">DK / {String(index).padStart(2, "0")}</span>}
        </div>
      )}
    </article>
  );
}
