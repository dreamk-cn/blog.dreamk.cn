import { revalidateTaxonomyWriteCaches } from "@/lib/public-cache";
import { createCategory, deleteCategory, updateCategory } from "@/services/category-service";
import { createTag, deleteTag, updateTag } from "@/services/tag-service";

export async function createAdminCategory(input: { name: string; slug?: string }) {
  const result = await createCategory(input);
  if (result.error) return result;
  revalidateTaxonomyWriteCaches("categories", [result.data.slug]);
  return result;
}

export async function updateAdminCategory(input: { id: string; name: string; slug?: string }) {
  const result = await updateCategory(input);
  if (result.error) return result;
  revalidateTaxonomyWriteCaches("categories", [result.previousSlug, result.data.slug]);
  return result;
}

export async function deleteAdminCategory(id: string) {
  const result = await deleteCategory(id);
  if (result.error) return result;
  revalidateTaxonomyWriteCaches("categories", [result.data.slug]);
  return result;
}

export async function createAdminTag(input: { name: string; slug?: string }) {
  const result = await createTag(input);
  if (result.error) return result;
  revalidateTaxonomyWriteCaches("tags", [result.data.slug]);
  return result;
}

export async function updateAdminTag(input: { id: string; name: string; slug?: string }) {
  const result = await updateTag(input);
  if (result.error) return result;
  revalidateTaxonomyWriteCaches("tags", [result.previousSlug, result.data.slug]);
  return result;
}

export async function deleteAdminTag(id: string) {
  const result = await deleteTag(id);
  if (result.error) return result;
  revalidateTaxonomyWriteCaches("tags", [result.data.slug]);
  return result;
}
