import { collectPostSlugs, collectTagSlugs, isPostWithTags } from "@/lib/post-revalidation";
import { revalidatePostAndTagCaches } from "@/lib/public-cache";
import {
  createPost,
  deletePosts,
  getPostRevalidationMetaById,
  getPostsRevalidationMetaByIds,
  updatePost,
} from "@/services/post-service";

type PostTagInput = { id?: string; name?: string; slug?: string };

export type AdminPostWriteInput = {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  coverMediaFileIds?: string[];
  contentMediaFileIds?: string[];
  categoryId?: string;
  category?: { id?: string; name?: string; slug?: string };
  tags: PostTagInput[];
  publishedAt?: Date;
};

export async function createAdminPost(input: AdminPostWriteInput & { userId: string }) {
  const newPost = await createPost(input);

  if (newPost && "error" in newPost && newPost.error) {
    return newPost;
  }

  if (isPostWithTags(newPost)) {
    revalidatePostAndTagCaches({
      postSlugs: [newPost.slug],
      tagSlugs: collectTagSlugs(newPost.tags),
    });
  }

  return newPost;
}

export async function updateAdminPost(input: AdminPostWriteInput & { id: string }) {
  const existingPost = await getPostRevalidationMetaById(input.id);
  const updatedPost = await updatePost(input);

  if (!updatedPost) {
    return null;
  }

  if ("error" in updatedPost && updatedPost.error) {
    return updatedPost;
  }

  if (isPostWithTags(updatedPost)) {
    revalidatePostAndTagCaches({
      postSlugs: collectPostSlugs(existingPost, updatedPost),
      tagSlugs: collectTagSlugs(existingPost?.tags, updatedPost.tags),
    });
  }

  return updatedPost;
}

export async function deleteAdminPosts(ids: string[]) {
  const postsToDelete = await getPostsRevalidationMetaByIds(ids);
  const result = await deletePosts(ids);

  revalidatePostAndTagCaches({
    postSlugs: collectPostSlugs(postsToDelete),
    tagSlugs: collectTagSlugs(...postsToDelete.map((post) => post.tags)),
  });

  return result;
}
