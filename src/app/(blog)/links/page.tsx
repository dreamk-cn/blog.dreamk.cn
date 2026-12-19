import type { Metadata } from "next";
import { FriendLinkApplyForm } from "@/components/friend-link/friend-link-apply-form";
import { FriendLinkGrid } from "@/components/friend-link/friend-link-grid";
import { FriendLinkHero } from "@/components/friend-link/friend-link-hero";
import { siteConfig } from "@/config/site";
import { buildCanonical, buildIndexRobots } from "@/lib/seo";
import { listApprovedFriendLinks } from "@/services/friend-link-service";

export const metadata: Metadata = {
  title: "友链",
  description: `浏览 ${siteConfig.name} 的友情链接，了解互换友链的方式并提交申请。`,
  alternates: buildCanonical("/links"),
  robots: buildIndexRobots(),
};

export default async function LinksPage() {
  const friendLinks = await listApprovedFriendLinks();

  return (
    <main className="field-shell field-page">
      <FriendLinkHero count={friendLinks.length} />
      <FriendLinkGrid items={friendLinks} />
      <FriendLinkApplyForm />
    </main>
  );
}
