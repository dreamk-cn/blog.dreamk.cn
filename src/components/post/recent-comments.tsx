import { stripMarkdownPreview } from "@/lib/strip-markdown-preview";
import { postPathWithCommentAnchor } from "@/lib/comment-anchor";
import { postPath } from "@/lib/site-url";
import { formatDate } from "@/lib/format-datetime";
import { AppLink } from "@/components/ui/app-link";

type RecentComment = {
  id: string;
  content: string;
  createdAt: string | Date;
  user: {
    name: string | null;
    image: string | null;
  } | null;
  post: {
    title: string;
    slug: string;
  };
};

export function RecentComments({ comments }: { comments: RecentComment[] }) {
  return (
    <section aria-labelledby="field-comments-title">
      <p className="field-kicker">04 / CONVERSATIONS</p>
      <h2 id="field-comments-title">最近留言</h2>
      <ul>
        {comments.map((comment) => {
          const authorName = comment.user?.name?.trim() || "匿名访客";
          const href = postPathWithCommentAnchor(postPath(comment.post.slug), comment.id);

          return (
            <li key={comment.id}>
              <AppLink href={href} scroll={false}>
              <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
                <span className="truncate font-semibold">
                  {authorName}
                </span>
                <time className="shrink-0 whitespace-nowrap" dateTime={new Date(comment.createdAt).toISOString()}>
                  {formatDate(comment.createdAt)}
                </time>
              </div>
              <p className="mt-1 line-clamp-2 text-sm leading-snug text-text-base">
                {stripMarkdownPreview(comment.content)}
              </p>
              <p className="mt-1 line-clamp-1 text-xs text-text-muted">
                《{comment.post.title}》
              </p>
              </AppLink>
            </li>
          );
        })}
      </ul>
      {!comments.length && <p className="field-empty">暂无留言。</p>}
    </section>
  );
}
