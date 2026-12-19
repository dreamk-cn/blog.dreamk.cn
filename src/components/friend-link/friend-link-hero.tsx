import { FieldHeading } from "@/components/layouts/blog/field-heading";

export function FriendLinkHero({ count }: { count: number }) {
  return (
    <FieldHeading label="NETWORK / THE OPEN WEB" title="友情链接" description={`沿着链接去别人的网站逛逛。这里收录了 ${count} 个站点。`}>
      <a href="#apply" className="field-text-link">申请互换链接 <span aria-hidden>↓</span></a>
    </FieldHeading>
  );
}
