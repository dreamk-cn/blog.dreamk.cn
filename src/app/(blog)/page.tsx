import type { Metadata } from "next";
import { PostCard } from "@/components/post/post-card";
import { GeometryLab } from "@/components/layouts/blog/geometry-lab";
import { HotPosts } from "@/components/post/hot-posts";
import { RecentComments } from "@/components/post/recent-comments";
import { AppLink } from "@/components/ui/app-link";
import { siteConfig } from "@/config/site";
import { buildCanonical } from "@/lib/seo";
import { listPublicCategories } from "@/services/category-service";
import { listPublicTags } from "@/services/tag-service";
import { listApprovedFriendLinks } from "@/services/friend-link-service";
import { categoryPath, tagPath } from "@/lib/site-url";
import { listRecentApprovedComments } from "@/services/comment-service";
import {
  listHotPublicPosts,
  listRecentPublicPosts,
} from "@/services/post-service";

const HOME_RECENT_POSTS_LIMIT = 6;
const HOME_RECENT_COMMENTS_LIMIT = 8;

export const metadata: Metadata = {
  description: siteConfig.description,
  alternates: buildCanonical("/"),
};

export default async function Home() {
  const [posts, hotPosts, recentComments, categories, tags, friendLinks] =
    await Promise.all([
      listRecentPublicPosts(HOME_RECENT_POSTS_LIMIT),
      listHotPublicPosts(8),
      listRecentApprovedComments(HOME_RECENT_COMMENTS_LIMIT),
      listPublicCategories(16),
      listPublicTags(16),
      listApprovedFriendLinks(),
    ]);

  return (
    <main>
      <section className="field-hero" aria-labelledby="field-home-title">
        <div className="field-shell">
          <div className="field-hero__grid">
            <div className="field-hero__intro">
              <p className="field-kicker"><span aria-hidden>✳</span> 梦刻 / INDEPENDENT DEV JOURNAL</p>
              <h1 id="field-home-title" lang="en">Build.<br />Break.<br /><em>Repeat.</em></h1>
              <p className="field-hero__description">写代码，拆系统，重做一遍。<br />这里是梦刻的工程手记，也是 Web 实验场。</p>
              <div className="field-hero__actions">
                <AppLink href="/posts" className="field-action field-action--primary field-hero__cta">阅读文章 <span aria-hidden>↗</span></AppLink>
                <AppLink href="/about" className="field-hero__about">关于梦刻 <span aria-hidden>↗</span></AppLink>
              </div>
            </div>
            <GeometryLab />
          </div>
          <div className="field-hero__rail field-mono">
            <span>01 — WEB ENGINEERING</span>
            <span>02 — DESIGN &amp; EXPERIMENTS</span>
            <a href="#latest">向下浏览 <span aria-hidden>↓</span></a>
          </div>
        </div>
      </section>

      <div className="field-shell">
        <section id="latest" className="field-section" aria-labelledby="field-latest-title">
          <header className="field-section__header">
            <div><p className="field-kicker">01 / THE JOURNAL</p><h2 id="field-latest-title">最新手记<span>.</span></h2></div>
            <AppLink href="/posts" className="field-text-link">查看全部文章 <span aria-hidden>↗</span></AppLink>
          </header>
          {posts.length ? (
            <div className="field-post-list">
              {posts.map((post, index) => <PostCard key={post.id} post={post} index={index + 1} lead={index === 0} heading="h3" />)}
            </div>
          ) : <p className="field-empty">还没有发布文章。</p>}
        </section>

        <section className="field-section field-section--compact" aria-labelledby="field-map-title">
          <header className="field-section__header">
            <div><p className="field-kicker">02 / THE INDEX</p><h2 id="field-map-title">内容索引<span>.</span></h2></div>
            <AppLink href="/archive" className="field-text-link">按时间归档 <span aria-hidden>↗</span></AppLink>
          </header>
          <div className="field-directory">
            <div>
              <h3><AppLink href="/categories">分类 <span aria-hidden>↗</span></AppLink></h3>
              {categories.length ? <ul>{categories.map((category) => <li key={category.id}><AppLink href={categoryPath(category.slug)}>{category.name}</AppLink></li>)}</ul> : <p>暂无分类</p>}
            </div>
            <div>
              <h3><AppLink href="/tags">标签 <span aria-hidden>↗</span></AppLink></h3>
              {tags.length ? <ul>{tags.map((tag) => <li key={tag.id}><AppLink href={tagPath(tag.slug)}>#{tag.name}</AppLink></li>)}</ul> : <p>暂无标签</p>}
            </div>
          </div>
        </section>

        <div className="field-paired field-section">
          <HotPosts posts={hotPosts} />
          <RecentComments comments={recentComments} />
        </div>
        {friendLinks.length > 0 && (
          <section aria-labelledby="field-network-title" className="field-home-network">
            <div>
              <p className="field-kicker">05 / THE OPEN WEB</p>
              <h2 id="field-network-title">沿着链接，去别处逛逛。</h2>
            </div>
            <ul>
              {friendLinks.slice(0, 6).map((link) => (
                <li key={link.id}><AppLink href={link.url} target="_blank" rel="noreferrer">{link.name} <span aria-hidden>↗</span></AppLink></li>
              ))}
            </ul>
            <AppLink href="/links" className="field-text-link">查看全部友链 <span aria-hidden>↗</span></AppLink>
          </section>
        )}
      </div>
    </main>
  );
}
