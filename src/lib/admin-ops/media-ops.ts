import { uploadCategoryToMediaCategory } from "@/schemas/media";
import { createMediaFile } from "@/services/media-file-service";

export async function registerAdminExternalMedia(input: {
  url: string;
  category: "asset" | "covers" | "images";
  userId: string;
}) {
  const mediaFile = await createMediaFile({
    source: "EXTERNAL",
    url: input.url,
    category: uploadCategoryToMediaCategory(input.category),
    userId: input.userId,
  });

  return {
    id: mediaFile.id,
    url: mediaFile.url,
    source: "EXTERNAL" as const,
    category: mediaFile.category,
  };
}
