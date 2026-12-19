import type { Metadata } from "next";
import Image from "next/image";
import { AppLink } from "@/components/ui/app-link";
import { FieldHeading } from "@/components/layouts/blog/field-heading";
import { ArticleMarkdown } from "@/components/post/article-markdown";
import { PostComments } from "@/components/post/comment";
import { contentConfig } from "@/config/content";
import { siteConfig } from "@/config/site";
import { toIsoString } from "@/lib/format-datetime";
import { buildCanonical } from "@/lib/seo";
import {
  countApprovedCommentsByPostSlug,
  listApprovedCommentsBySlug,
} from "@/services/comment-service";
import {
  getPublishedPostBySlugCached,
  getPublishedPostMetadataBySlugCached,
} from "@/services/post-service";
import { PUBLIC_ABOUT_REVALIDATE_SEC } from "@/lib/public-cache";

const ABOUT_SLUG = contentConfig.pageSlugs.about;
const ROOT_PAGE_SIZE = 20;
const REPLY_PAGE_SIZE = 5;

async function getAboutPost() {
  return getPublishedPostBySlugCached(ABOUT_SLUG, PUBLIC_ABOUT_REVALIDATE_SEC);
}

type AboutPageData =
  | {
      status: "ok";
      post: NonNullable<Awaited<ReturnType<typeof getAboutPost>>>;
      commentBundle: Awaited<ReturnType<typeof listApprovedCommentsBySlug>>;
      totalApprovedCommentCount: number;
    }
  | { status: "not_found" }
  | { status: "db_error" };

async function getAboutPageDataSafe(): Promise<AboutPageData> {
  try {
    const [post, commentBundle, totalApprovedCommentCount] = await Promise.all([
      getAboutPost(),
      listApprovedCommentsBySlug(ABOUT_SLUG, {
        rootSkip: 0,
        rootTake: ROOT_PAGE_SIZE,
        replySkip: 0,
        replyTake: REPLY_PAGE_SIZE,
      }),
      countApprovedCommentsByPostSlug(ABOUT_SLUG),
    ]);

    if (!post) {
      return { status: "not_found" };
    }

    return { status: "ok", post, commentBundle, totalApprovedCommentCount };
  } catch {
    return { status: "db_error" };
  }
}

export async function generateMetadata(): Promise<Metadata> {
  try {
    const post = await getPublishedPostMetadataBySlugCached(
      ABOUT_SLUG,
      PUBLIC_ABOUT_REVALIDATE_SEC,
    );

    if (!post) {
      return {
        title: "关于",
        description: siteConfig.description,
        alternates: buildCanonical("/about"),
      };
    }

    return {
      title: post.title,
      description: post.excerpt || siteConfig.description,
      alternates: buildCanonical("/about"),
    };
  } catch {
    return {
      title: "关于",
      description: siteConfig.description,
      alternates: buildCanonical("/about"),
    };
  }
}

export default async function AboutPage() {
  const data = await getAboutPageDataSafe();

  if (data.status !== "ok") {
    return (
      <main className="field-shell field-page">
        <FieldHeading label="PROFILE / DREAMK" title="关于梦刻" description={data.status === "db_error" ? "关于页暂时不可用，请稍后刷新重试。" : "关于页尚未发布。"}>
          <AppLink href="/posts" className="field-text-link">去看看其他文章 <span aria-hidden>↗</span></AppLink>
        </FieldHeading>
      </main>
    );
  }

  const { post, commentBundle, totalApprovedCommentCount } = data;
  const { comments, totalRootCount } = commentBundle;

  return (
    <main className="field-shell field-page">
      <div className="field-reading">
        <article>
          <div className="field-profile">
            <FieldHeading label="PROFILE / DREAMK" title={post.title}>
              <AppLink href={siteConfig.links.github} target="_blank" rel="noreferrer" className="field-text-link">GitHub <span aria-hidden>↗</span></AppLink>
            </FieldHeading>
            <Image src={siteConfig.avatar} alt="梦刻的头像" width={128} height={128} className="field-profile__avatar" />
          </div>
          <div className="field-article-body border-t border-border">
            <ArticleMarkdown content={post.content || ""} />
          </div>
        </article>

        <PostComments
          key={ABOUT_SLUG}
          slug={ABOUT_SLUG}
          rootPageSize={ROOT_PAGE_SIZE}
          replyPageSize={REPLY_PAGE_SIZE}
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
    </main>
  );
}
