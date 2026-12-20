import { extractMarkdownImageUrls } from "@/lib/blog-mcp/markdown-images";
import { assertPostContentUpdate } from "@/lib/blog-mcp/post-content";
import { createAdminPost, updateAdminPost } from "@/lib/admin-ops/post-ops";
import { stripMarkdownPreview } from "@/lib/strip-markdown-preview";
import { normalizeSlug } from "@/lib/slug";
import { findActiveMediaFilesByUrls } from "@/services/media-file-service";
import { getPostDetail } from "@/services/post-service";

type PostTagInput = { id?: string; name?: string; slug?: string };

type CoverRelation = { mediaFile: { id: string; url: string } };
type ContentRelation = { mediaFile: { id: string; url: string } };

function mediaIds(relations: Array<{ mediaFile: { id: string } }> | undefined) {
  return (relations ?? []).map((item) => item.mediaFile.id);
}

function isPostWriteError(value: unknown): value is { error: string } {
  return Boolean(
    value &&
      typeof value === "object" &&
      "error" in value &&
      typeof (value as { error?: unknown }).error === "string",
  );
}

type AdminPostDetail = {
  id: string;
  title: string;
  slug: string;
  content: string | null;
  excerpt: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  categoryId: string | null;
  publishedAt: Date | null;
  category: { id: string; name: string; slug: string } | null;
  tags: Array<{ id: string; name: string; slug: string }>;
  coverMedia: CoverRelation[];
  contentMedia: ContentRelation[];
};

function isAdminPostDetail(value: unknown): value is AdminPostDetail {
  return Boolean(
    value &&
      typeof value === "object" &&
      "id" in value &&
      typeof (value as { id?: unknown }).id === "string" &&
      "tags" in value &&
      "coverMedia" in value &&
      "contentMedia" in value,
  );
}

export function summarizePostMedia(post: {
  coverMedia?: CoverRelation[] | null;
  contentMedia?: ContentRelation[] | null;
}) {
  return {
    coverMediaFileIds: mediaIds(post.coverMedia ?? undefined),
    contentMediaFileIds: mediaIds(post.contentMedia ?? undefined),
    coverMedia: (post.coverMedia ?? []).map((item) => item.mediaFile),
    contentMedia: (post.contentMedia ?? []).map((item) => item.mediaFile),
  };
}

async function resolveContentMediaIds(content: string, explicitIds?: string[]) {
  if (explicitIds) {
    return { ids: explicitIds, unmatchedUrls: [] as string[] };
  }

  const urls = extractMarkdownImageUrls(content);
  if (urls.length === 0) {
    return { ids: [] as string[], unmatchedUrls: [] as string[] };
  }

  const files = await findActiveMediaFilesByUrls(urls);
  const matched = new Map(files.map((file) => [file.url, file.id]));
  const ids = urls.map((url) => matched.get(url)).filter((id): id is string => Boolean(id));
  const unmatchedUrls = urls.filter((url) => !matched.has(url));
  return { ids: [...new Set(ids)], unmatchedUrls };
}

export async function createMcpPost(input: {
  userId: string;
  title: string;
  content: string;
  slug?: string;
  excerpt?: string;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured?: boolean;
  coverMediaFileIds?: string[];
  contentMediaFileIds?: string[];
  categoryId?: string;
  category?: { id?: string; name?: string; slug?: string };
  tags?: PostTagInput[];
  publishedAt?: Date;
}) {
  const slug = normalizeSlug(input.slug || input.title);
  if (!slug) {
    return { error: "无法从标题生成 slug，请手动提供" as const };
  }

  const excerpt = input.excerpt?.trim() || stripMarkdownPreview(input.content, 160);
  if (!excerpt) {
    return { error: "摘要不能为空" as const };
  }

  const contentMedia = await resolveContentMediaIds(input.content, input.contentMediaFileIds);
  const created = await createAdminPost({
    userId: input.userId,
    title: input.title,
    slug,
    content: input.content,
    excerpt,
    status: input.status ?? "DRAFT",
    featured: input.featured ?? false,
    coverMediaFileIds: input.coverMediaFileIds ?? [],
    contentMediaFileIds: contentMedia.ids,
    categoryId: input.categoryId,
    category: input.category,
    tags: input.tags ?? [],
    publishedAt: input.publishedAt,
  });

  if (isPostWriteError(created)) {
    return created;
  }
  if (!isAdminPostDetail(created)) {
    return { error: "创建文章失败" as const };
  }

  return {
    post: created,
    unmatchedContentImageUrls: contentMedia.unmatchedUrls,
    media: summarizePostMedia(created),
  };
}

export async function updateMcpPost(input: {
  id: string;
  title?: string;
  slug?: string;
  content?: string;
  contentLength?: number;
  excerpt?: string;
  featured?: boolean;
  coverMediaFileIds?: string[];
  contentMediaFileIds?: string[];
  categoryId?: string | null;
  category?: { id?: string; name?: string; slug?: string };
  tags?: PostTagInput[];
  publishedAt?: Date;
}) {
  const existing = await getPostDetail({ id: input.id, isAdmin: true });
  if (!existing) {
    return { error: "文章不存在" as const };
  }

  const currentContent = existing.content ?? "";
  if (input.content !== undefined) {
    const guard = assertPostContentUpdate({
      currentContent,
      nextContent: input.content,
      contentLength: input.contentLength,
    });
    if ("error" in guard) return guard;
  }

  const nextContent = input.content ?? currentContent;
  let contentMediaFileIds = input.contentMediaFileIds;
  let unmatchedUrls: string[] = [];

  if (contentMediaFileIds === undefined) {
    if (input.content !== undefined) {
      const resolved = await resolveContentMediaIds(nextContent);
      contentMediaFileIds = resolved.ids;
      unmatchedUrls = resolved.unmatchedUrls;
    } else {
      contentMediaFileIds = mediaIds(existing.contentMedia);
    }
  }

  const coverMediaFileIds = input.coverMediaFileIds ?? mediaIds(existing.coverMedia);
  const categoryId =
    input.categoryId === null
      ? ""
      : input.categoryId !== undefined
        ? input.categoryId
        : existing.categoryId ?? undefined;

  const updated = await updateAdminPost({
    id: existing.id,
    title: input.title ?? existing.title,
    slug: input.slug ? normalizeSlug(input.slug) : existing.slug,
    content: nextContent,
    excerpt: input.excerpt ?? existing.excerpt ?? "",
    status: existing.status,
    featured: input.featured ?? existing.featured,
    coverMediaFileIds,
    contentMediaFileIds,
    categoryId,
    category: input.category,
    tags:
      input.tags ??
      existing.tags.map((tag) => ({ id: tag.id, name: tag.name, slug: tag.slug })),
    publishedAt: input.publishedAt ?? existing.publishedAt ?? undefined,
  });

  if (!updated) {
    return { error: "文章不存在" as const };
  }
  if (isPostWriteError(updated)) {
    return updated;
  }
  if (!isAdminPostDetail(updated)) {
    return { error: "更新文章失败" as const };
  }

  return {
    post: updated,
    unmatchedContentImageUrls: unmatchedUrls,
    media: summarizePostMedia(updated),
  };
}

export async function setMcpPostStatus(input: {
  id: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt?: Date;
}) {
  const existing = await getPostDetail({ id: input.id, isAdmin: true });
  if (!existing) {
    return { error: "文章不存在" as const };
  }

  const updated = await updateAdminPost({
    id: existing.id,
    title: existing.title,
    slug: existing.slug,
    content: existing.content ?? "",
    excerpt: existing.excerpt ?? "",
    status: input.status,
    featured: existing.featured,
    coverMediaFileIds: mediaIds(existing.coverMedia),
    contentMediaFileIds: mediaIds(existing.contentMedia),
    categoryId: existing.categoryId ?? undefined,
    tags: existing.tags.map((tag) => ({ id: tag.id, name: tag.name, slug: tag.slug })),
    publishedAt: input.publishedAt ?? existing.publishedAt ?? undefined,
  });

  if (!updated) {
    return { error: "文章不存在" as const };
  }
  if (isPostWriteError(updated)) {
    return updated;
  }
  if (!isAdminPostDetail(updated)) {
    return { error: "更新文章状态失败" as const };
  }

  return {
    post: updated,
    media: summarizePostMedia(updated),
  };
}
