import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { reviewAdminComment } from "@/lib/admin-ops/comment-ops";
import { createAdminFriendLink, updateAdminFriendLink } from "@/lib/admin-ops/friend-link-ops";
import { registerAdminExternalMedia } from "@/lib/admin-ops/media-ops";
import {
  createAdminCategory,
  createAdminTag,
  updateAdminCategory,
  updateAdminTag,
} from "@/lib/admin-ops/taxonomy-ops";
import { resolveMcpAdminActor } from "@/lib/blog-mcp/auth";
import { slicePostContent } from "@/lib/blog-mcp/post-content";
import { createMcpPost, setMcpPostStatus, summarizePostMedia, updateMcpPost } from "@/lib/blog-mcp/post-write";
import { mcpCaughtError, mcpError, mcpText, toIso } from "@/lib/blog-mcp/result";
import { getDashboardStats } from "@/services/admin-dashboard-stats";
import { getCategoryById, listCategories } from "@/services/category-service";
import { listComments } from "@/services/comment-service";
import { getFriendLinkById, listFriendLinks } from "@/services/friend-link-service";
import { listMediaFiles } from "@/services/media-file-service";
import { generatePostExcerpt, generatePostSlug, getPostDetail, listPosts } from "@/services/post-service";
import { getTagById, listTags } from "@/services/tag-service";

const MAX_PAGE_SIZE = 20;

function clampPageSize(pageSize?: number) {
  return Math.min(Math.max(pageSize ?? 10, 1), MAX_PAGE_SIZE);
}

function clampPageNo(pageNo?: number) {
  return Math.max(pageNo ?? 1, 1);
}

async function withActor<T>(run: (userId: string) => Promise<T>) {
  const resolved = await resolveMcpAdminActor();
  if (!resolved.ok) {
    return mcpError(resolved.error);
  }
  return run(resolved.actor.id);
}

function postMeta(post: {
  id: string;
  title: string;
  slug: string;
  status: string;
  featured: boolean;
  excerpt: string | null;
  categoryId: string | null;
  category?: { id: string; name: string; slug: string } | null;
  tags?: Array<{ id: string; name: string; slug: string }>;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  viewCount?: number;
  coverMedia?: Array<{ mediaFile: { id: string; url: string } }>;
  contentMedia?: Array<{ mediaFile: { id: string; url: string } }>;
}) {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    status: post.status,
    featured: post.featured,
    excerpt: post.excerpt,
    viewCount: post.viewCount,
    categoryId: post.categoryId,
    category: post.category
      ? { id: post.category.id, name: post.category.name, slug: post.category.slug }
      : null,
    tags: (post.tags ?? []).map((tag) => ({ id: tag.id, name: tag.name, slug: tag.slug })),
    publishedAt: toIso(post.publishedAt),
    createdAt: toIso(post.createdAt),
    updatedAt: toIso(post.updatedAt),
    ...summarizePostMedia(post),
  };
}

export function registerBlogMcpTools(server: McpServer) {
  server.registerTool(
    "get_dashboard_stats",
    {
      description: "获取后台仪表盘统计，包括文章、评论、用户、分类、标签、友链汇总。",
      annotations: { readOnlyHint: true },
    },
    async () => {
      try {
        return mcpText(await getDashboardStats());
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "list_posts",
    {
      description: "分页查询文章列表，含草稿、已发布、已归档。列表不返回正文。",
      annotations: { readOnlyHint: true },
      inputSchema: {
        pageNo: z.number().int().optional(),
        pageSize: z.number().int().optional(),
        keyword: z.string().optional(),
        status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
        sortBy: z.enum(["createdAt", "updatedAt", "title"]).optional(),
        sortOrder: z.enum(["asc", "desc"]).optional(),
      },
    },
    async (args) => {
      try {
        const pageNo = clampPageNo(args.pageNo);
        const pageSize = clampPageSize(args.pageSize);
        const { posts, total } = await listPosts({
          pageNo,
          pageSize,
          keyword: args.keyword,
          status: args.status,
          sortBy: args.sortBy ?? "createdAt",
          sortOrder: args.sortOrder ?? "desc",
          isAdmin: true,
        });

        return mcpText({
          total,
          pageNo,
          pageSize,
          posts: posts.map((post) => {
            const meta = postMeta(post);
            return {
              id: meta.id,
              title: meta.title,
              slug: meta.slug,
              status: meta.status,
              featured: meta.featured,
              excerpt: meta.excerpt,
              viewCount: meta.viewCount,
              category: meta.category,
              tags: meta.tags,
              publishedAt: meta.publishedAt,
              createdAt: meta.createdAt,
              updatedAt: meta.updatedAt,
              coverMediaFileIds: meta.coverMediaFileIds,
            };
          }),
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "get_post_detail",
    {
      description:
        "按 id 或 slug 读取文章。正文默认分页返回，并带 truncated、contentLength。truncated 为 true 时禁止把返回 content 用于 update_post 整篇覆盖；请继续用 contentOffset 读取，或设置 includeFullContent。",
      annotations: { readOnlyHint: true },
      inputSchema: {
        id: z.string().optional(),
        slug: z.string().optional(),
        status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
        includeContent: z.boolean().optional(),
        includeFullContent: z.boolean().optional(),
        contentOffset: z.number().int().optional(),
        contentLimit: z.number().int().optional(),
      },
    },
    async (args) => {
      try {
        if (!args.id && !args.slug) {
          return mcpError("请提供 id 或 slug");
        }
        const post = await getPostDetail({
          id: args.id,
          slug: args.slug,
          status: args.status,
          isAdmin: true,
        });
        if (!post) return mcpError("未找到文章");

        const includeContent = args.includeContent !== false;
        const slice = includeContent
          ? slicePostContent(post.content, {
              offset: args.contentOffset,
              limit: args.contentLimit,
              includeFullContent: args.includeFullContent,
            })
          : null;

        return mcpText({
          ...postMeta(post),
          content: slice?.content ?? null,
          truncated: slice?.truncated ?? false,
          contentLength: slice?.contentLength ?? (post.content ?? "").length,
          contentOffset: slice?.contentOffset ?? 0,
          contentReturnedLength: slice?.contentReturnedLength ?? 0,
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "list_comments",
    {
      description: "分页查询评论。作者只返回昵称和角色，不含邮箱。",
      annotations: { readOnlyHint: true },
      inputSchema: {
        pageNo: z.number().int().optional(),
        pageSize: z.number().int().optional(),
        keyword: z.string().optional(),
        status: z.enum(["PENDING", "APPROVED", "SPAM", "DELETED"]).optional(),
        sortOrder: z.enum(["asc", "desc"]).optional(),
      },
    },
    async (args) => {
      try {
        const pageNo = clampPageNo(args.pageNo);
        const pageSize = clampPageSize(args.pageSize);
        const { comments, total } = await listComments({
          pageNo,
          pageSize,
          keyword: args.keyword,
          status: args.status,
          sortOrder: args.sortOrder ?? "desc",
        });

        return mcpText({
          total,
          pageNo,
          pageSize,
          comments: comments.map((comment) => ({
            id: comment.id,
            content: comment.content,
            status: comment.status,
            parentId: comment.parentId,
            post: comment.post,
            author: comment.user
              ? { name: comment.user.name, role: comment.user.role }
              : { name: "匿名访客", role: null },
            createdAt: toIso(comment.createdAt),
          })),
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "list_categories",
    {
      description: "查询分类列表。",
      annotations: { readOnlyHint: true },
      inputSchema: { keyword: z.string().optional() },
    },
    async (args) => {
      try {
        const categories = await listCategories(args.keyword ?? "");
        return mcpText({
          total: categories.length,
          categories: categories.map((category) => ({
            id: category.id,
            name: category.name,
            slug: category.slug,
          })),
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "list_tags",
    {
      description: "查询标签列表。",
      annotations: { readOnlyHint: true },
      inputSchema: { keyword: z.string().optional() },
    },
    async (args) => {
      try {
        const tags = await listTags(args.keyword ?? "");
        return mcpText({
          total: tags.length,
          tags: tags.map((tag) => ({ id: tag.id, name: tag.name, slug: tag.slug })),
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "list_friend_links",
    {
      description: "查询友链列表。不返回提交者邮箱。",
      annotations: { readOnlyHint: true },
      inputSchema: {
        keyword: z.string().optional(),
        status: z.enum(["PENDING", "APPROVED", "REJECTED", "HIDDEN"]).optional(),
      },
    },
    async (args) => {
      try {
        const links = await listFriendLinks({
          keyword: args.keyword,
          status: args.status,
        });
        return mcpText({
          total: links.length,
          friendLinks: links.map((link) => ({
            id: link.id,
            name: link.name,
            url: link.url,
            avatar: link.avatar,
            description: link.description,
            status: link.status,
            sortOrder: link.sortOrder,
          })),
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "list_media_files",
    {
      description: "分页查询媒体库。usageCount 为封面和正文引用次数。",
      annotations: { readOnlyHint: true },
      inputSchema: {
        pageNo: z.number().int().optional(),
        pageSize: z.number().int().optional(),
        keyword: z.string().optional(),
        category: z.enum(["ALL", "ASSET", "COVER", "CONTENT"]).optional(),
        source: z.enum(["ALL", "UPLOAD", "EXTERNAL"]).optional(),
      },
    },
    async (args) => {
      try {
        const pageNo = clampPageNo(args.pageNo);
        const pageSize = clampPageSize(args.pageSize);
        const { list, total } = await listMediaFiles({
          pageNo,
          pageSize,
          keyword: args.keyword,
          category: args.category ?? "ALL",
          source: args.source ?? "ALL",
          sortBy: "createdAt",
          sortOrder: "desc",
        });
        return mcpText({ total, pageNo, pageSize, mediaFiles: list });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "generate_post_slug",
    {
      description: "根据标题和可选正文生成 slug。需要站点已配置 DEEPSEEK_API_KEY。",
      inputSchema: {
        title: z.string().min(1),
        content: z.string().optional(),
      },
    },
    async (args) => {
      try {
        const result = await generatePostSlug(args);
        if (result.error) return mcpError(result.error);
        return mcpText(result.data);
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "generate_post_excerpt",
    {
      description: "根据正文生成摘要。需要站点已配置 DEEPSEEK_API_KEY。",
      inputSchema: {
        content: z.string().min(20),
      },
    },
    async (args) => {
      try {
        const result = await generatePostExcerpt(args);
        if (result.error) return mcpError(result.error);
        return mcpText(result.data);
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "create_post",
    {
      description:
        "创建文章。默认保存为草稿。发布请随后调用 set_post_status。封面和正文图需传媒体 ID；若省略 contentMediaFileIds，会按正文图片 URL 匹配媒体库。",
      inputSchema: {
        title: z.string().min(1).max(255),
        content: z.string().min(1),
        slug: z.string().optional(),
        excerpt: z.string().optional(),
        featured: z.boolean().optional(),
        coverMediaFileIds: z.array(z.string()).optional(),
        contentMediaFileIds: z.array(z.string()).optional(),
        categoryId: z.string().optional(),
        category: z
          .object({
            id: z.string().optional(),
            name: z.string().optional(),
            slug: z.string().optional(),
          })
          .optional(),
        tags: z
          .array(
            z.object({
              id: z.string().optional(),
              name: z.string().optional(),
              slug: z.string().optional(),
            }),
          )
          .optional(),
      },
    },
    async (args) => {
      try {
        return await withActor(async (userId) => {
          const result = await createMcpPost({ ...args, userId });
          if ("error" in result && result.error) return mcpError(String(result.error));
          return mcpText(result);
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "update_post",
    {
      description:
        "局部更新文章，不能通过本工具改发布状态。更新正文时必须提供完整 content 和读取时的 contentLength。truncated 为 true 时禁止传 content 整篇覆盖。省略封面或正文图 ID 时保留原关联；若更新了正文且省略 contentMediaFileIds，会按正文图片 URL 重建引用。",
      inputSchema: {
        id: z.string().min(1),
        title: z.string().min(1).max(255).optional(),
        slug: z.string().optional(),
        content: z.string().optional(),
        contentLength: z.number().int().optional(),
        excerpt: z.string().optional(),
        featured: z.boolean().optional(),
        coverMediaFileIds: z.array(z.string()).optional(),
        contentMediaFileIds: z.array(z.string()).optional(),
        categoryId: z.string().nullable().optional(),
        category: z
          .object({
            id: z.string().optional(),
            name: z.string().optional(),
            slug: z.string().optional(),
          })
          .optional(),
        tags: z
          .array(
            z.object({
              id: z.string().optional(),
              name: z.string().optional(),
              slug: z.string().optional(),
            }),
          )
          .optional(),
      },
    },
    async (args) => {
      try {
        const result = await updateMcpPost(args);
        if ("error" in result && result.error) return mcpError(String(result.error));
        return mcpText(result);
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "set_post_status",
    {
      description: "显式修改文章状态：DRAFT、PUBLISHED、ARCHIVED。发布必须走这个工具。slug=about 的文章是关于页。",
      inputSchema: {
        id: z.string().min(1),
        status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
      },
    },
    async (args) => {
      try {
        const result = await setMcpPostStatus(args);
        if ("error" in result && result.error) return mcpError(String(result.error));
        return mcpText(result);
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "review_comment",
    {
      description: "审核评论：APPROVED、SPAM 或 PENDING。",
      inputSchema: {
        id: z.string().min(1),
        status: z.enum(["PENDING", "APPROVED", "SPAM"]),
      },
    },
    async (args) => {
      try {
        const result = await reviewAdminComment(args);
        if (!result) return mcpError("评论不存在");
        return mcpText({
          id: result.updated.id,
          status: result.updated.status,
          previousStatus: result.previousStatus,
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "create_category",
    {
      description: "创建分类。",
      inputSchema: {
        name: z.string().min(1).max(100),
        slug: z.string().optional(),
      },
    },
    async (args) => {
      try {
        const result = await createAdminCategory(args);
        if (result.error) return mcpError(result.error);
        return mcpText(result.data);
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "update_category",
    {
      description: "更新分类名称或 slug。未传的字段保持原值。",
      inputSchema: {
        id: z.string().min(1),
        name: z.string().min(1).max(100).optional(),
        slug: z.string().optional(),
      },
    },
    async (args) => {
      try {
        const existing = await getCategoryById(args.id);
        if (!existing) return mcpError("分类不存在");
        const result = await updateAdminCategory({
          id: args.id,
          name: args.name ?? existing.name,
          slug: args.slug ?? existing.slug,
        });
        if (result.error) return mcpError(result.error);
        return mcpText(result.data);
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "create_tag",
    {
      description: "创建标签。",
      inputSchema: {
        name: z.string().min(1).max(50),
        slug: z.string().optional(),
      },
    },
    async (args) => {
      try {
        const result = await createAdminTag(args);
        if (result.error) return mcpError(result.error);
        return mcpText(result.data);
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "update_tag",
    {
      description: "更新标签名称或 slug。未传的字段保持原值。",
      inputSchema: {
        id: z.string().min(1),
        name: z.string().min(1).max(50).optional(),
        slug: z.string().optional(),
      },
    },
    async (args) => {
      try {
        const existing = await getTagById(args.id);
        if (!existing) return mcpError("标签不存在");
        const result = await updateAdminTag({
          id: args.id,
          name: args.name ?? existing.name,
          slug: args.slug ?? existing.slug,
        });
        if (result.error) return mcpError(result.error);
        return mcpText(result.data);
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "create_friend_link",
    {
      description: "创建友链。默认状态为 PENDING，可直接设为 APPROVED。",
      inputSchema: {
        name: z.string().min(1).max(100),
        url: z.string().url().max(200),
        avatar: z.string().url().max(200).optional(),
        description: z.string().max(500).optional(),
        status: z.enum(["PENDING", "APPROVED", "REJECTED", "HIDDEN"]).optional(),
        sortOrder: z.number().int().min(0).max(9999).optional(),
      },
    },
    async (args) => {
      try {
        const result = await createAdminFriendLink(args);
        if (result.error) return mcpError(result.error);
        return mcpText({
          id: result.data.id,
          name: result.data.name,
          url: result.data.url,
          status: result.data.status,
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "update_friend_link",
    {
      description: "局部更新友链。通过、拒绝、隐藏都通过 status 完成。未传字段保持原值。",
      inputSchema: {
        id: z.string().min(1),
        name: z.string().min(1).max(100).optional(),
        url: z.string().url().max(200).optional(),
        avatar: z.string().url().max(200).optional(),
        description: z.string().max(500).optional(),
        status: z.enum(["PENDING", "APPROVED", "REJECTED", "HIDDEN"]).optional(),
        sortOrder: z.number().int().min(0).max(9999).optional(),
      },
    },
    async (args) => {
      try {
        const existing = await getFriendLinkById(args.id);
        if (!existing) return mcpError("友链不存在");
        const result = await updateAdminFriendLink({
          id: existing.id,
          name: args.name ?? existing.name,
          url: args.url ?? existing.url,
          email: existing.email ?? undefined,
          avatar: args.avatar ?? existing.avatar ?? undefined,
          description: args.description ?? existing.description ?? undefined,
          status: args.status ?? existing.status,
          sortOrder: args.sortOrder ?? existing.sortOrder,
        });
        if (result.error) return mcpError(result.error);
        return mcpText({
          id: result.data.id,
          name: result.data.name,
          url: result.data.url,
          status: result.data.status,
          sortOrder: result.data.sortOrder,
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );

  server.registerTool(
    "register_external_media",
    {
      description:
        "登记外链图片到媒体库。登记后必须把返回的 id 传给 create_post 或 update_post 的封面/正文图字段，否则媒体库会显示未引用。",
      inputSchema: {
        url: z.string().url().max(1024),
        category: z.enum(["asset", "covers", "images"]).optional(),
      },
    },
    async (args) => {
      try {
        return await withActor(async (userId) => {
          const media = await registerAdminExternalMedia({
            url: args.url,
            category: args.category ?? "asset",
            userId,
          });
          return mcpText(media);
        });
      } catch (err) {
        return mcpCaughtError(err);
      }
    },
  );
}
