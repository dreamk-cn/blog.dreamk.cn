import { ok } from "@/lib/api-response";
import { registerAdminExternalMedia } from "@/lib/admin-ops/media-ops";
import { parseJson, withAdmin } from "@/lib/route-handler";
import { ExternalMediaSchema } from "@/schemas/media";
import { NextResponse } from "next/server";

export const POST = withAdmin(async (request, admin) => {
  const json = await parseJson(request);
  if (json instanceof NextResponse) return json;

  const parsed = ExternalMediaSchema.parse(json ?? {});
  const mediaFile = await registerAdminExternalMedia({
    url: parsed.url,
    category: parsed.category,
    userId: admin.session.user.id,
  });

  return ok(mediaFile, "外链登记成功");
}, "登记外链失败");
