import type { Metadata } from "next";
import { AppLink } from "@/components/ui/app-link";
import { siteConfig } from "@/config/site";
import { buildCanonical, buildNoIndexRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "登录失败",
  description: `${siteConfig.name} 博客登录流程出现错误，请返回后重试。`,
  alternates: buildCanonical("/auth/error"),
  robots: buildNoIndexRobots(),
};

export default function Error() {
  return (
    <section className="field-auth__error" aria-labelledby="auth-error-title">
      <div className="field-auth__intro">
        <p className="field-kicker">ACCOUNT ACCESS / ERROR</p>
        <h1 id="auth-error-title">未能完成登录</h1>
        <p>请返回登录页面重试，或换一种登录方式。</p>
      </div>
      <div className="field-auth__error-actions">
        <AppLink href="/auth/signin" className="field-action field-action--primary">
          返回登录 <span aria-hidden>↗</span>
        </AppLink>
        <AppLink href="/" className="field-action">返回首页</AppLink>
      </div>
    </section>
  );
}
