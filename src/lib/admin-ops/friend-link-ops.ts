import { PUBLIC_CACHE_TAGS, revalidatePublicCache } from "@/lib/public-cache";
import {
  createFriendLink,
  deleteFriendLink,
  updateFriendLink,
} from "@/services/friend-link-service";

type FriendLinkWriteInput = {
  name: string;
  url: string;
  email?: string;
  avatar?: string;
  description?: string;
  status?: "PENDING" | "APPROVED" | "REJECTED" | "HIDDEN";
  sortOrder?: number;
};

export async function createAdminFriendLink(input: FriendLinkWriteInput) {
  const result = await createFriendLink(input);
  if (result.error) return result;
  revalidatePublicCache(PUBLIC_CACHE_TAGS.friendLinks);
  return result;
}

export async function updateAdminFriendLink(input: FriendLinkWriteInput & { id: string }) {
  const result = await updateFriendLink(input);
  if (result.error) return result;
  revalidatePublicCache(PUBLIC_CACHE_TAGS.friendLinks);
  return result;
}

export async function deleteAdminFriendLink(id: string) {
  const result = await deleteFriendLink(id);
  if (result.error) return result;
  revalidatePublicCache(PUBLIC_CACHE_TAGS.friendLinks);
  return result;
}
