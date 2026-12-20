import {
  PUBLIC_CACHE_TAGS,
  revalidatePublicCache,
  shouldRevalidatePublicComments,
} from "@/lib/public-cache";
import { notifyParentOnCommentApproved } from "@/services/comment-notify";
import { softDeleteComments, updateCommentStatus } from "@/services/comment-service";
import type { CommentStatus } from "@/generated/prisma";

export async function reviewAdminComment(input: { id: string; status: CommentStatus }) {
  const result = await updateCommentStatus(input);
  if (!result) {
    return null;
  }

  if (result.previousStatus === "PENDING" && input.status === "APPROVED") {
    void notifyParentOnCommentApproved(input.id).catch((err) => {
      console.error("[notifyParentOnCommentApproved]", err);
    });
  }

  if (shouldRevalidatePublicComments(result.previousStatus, input.status)) {
    revalidatePublicCache(PUBLIC_CACHE_TAGS.comments);
  }

  return result;
}

export async function deleteAdminComments(ids: string[]) {
  const result = await softDeleteComments(ids);
  if (result.count > 0) {
    revalidatePublicCache(PUBLIC_CACHE_TAGS.comments);
  }
  return result;
}
