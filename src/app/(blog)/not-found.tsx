import { FieldHeading } from "@/components/layouts/blog/field-heading";
import { AppLink } from "@/components/ui/app-link";

export default function BlogNotFound() {
  return (
    <main className="field-shell field-page">
      <FieldHeading label="404 / NOT FOUND" title="页面未找到" description="文章可能尚未发布，也可能是链接已失效。" />
      <div className="flex flex-wrap gap-3">
        <AppLink className="field-action field-action--primary" href="/">返回首页 <span aria-hidden>↗</span></AppLink>
        <AppLink className="field-action" href="/posts">浏览文章</AppLink>
      </div>
    </main>
  );
}
