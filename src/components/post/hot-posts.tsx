import { AppLink } from "@/components/ui/app-link";
import { postPath } from "@/lib/site-url";

type HotPost = {
  id: string;
  title: string;
  slug: string;
  viewCount: number;
};

export function HotPosts({ posts }: { posts: HotPost[] }) {
  return (
    <section aria-labelledby="field-popular-title">
      <p className="field-kicker">03 / MOST READ</p>
      <h2 id="field-popular-title">热门文章</h2>
      <ol>
        {posts.map((post, index) => (
          <li key={post.id}>
            <AppLink href={postPath(post.slug)} className="field-ranking">
              <span className="field-mono text-text-muted" aria-hidden>{String(index + 1).padStart(2, "0")}.</span>
              <span>{post.title}</span>
              <span className="field-mono text-xs text-text-muted">{post.viewCount} 浏览</span>
            </AppLink>
          </li>
        ))}
      </ol>
      {!posts.length && <p className="field-empty">暂无热门文章。</p>}
    </section>
  );
}
