import { AppLink } from "@/components/ui/app-link";
import { ClientAvatar, ClientAvatarFallback, ClientAvatarImage } from "@/components/ui/heroui-client";
import type { PublicFriendLink } from "@/services/friend-link-service";

function formatLinkHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function FriendLinkGrid({ items }: { items: PublicFriendLink[] }) {
  if (items.length === 0) {
    return <p className="field-empty">还没有友链，欢迎成为第一个申请的站点。</p>;
  }

  return (
    <ul className="field-links">
      {items.map((item) => (
        <li key={item.id}>
        <AppLink
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="field-links__item"
        >
            <ClientAvatar
              color="accent"
              className="h-12 w-12 shrink-0"
            >
              {item.avatar ? <ClientAvatarImage src={item.avatar} alt="" /> : null}
              <ClientAvatarFallback className="text-lg">{item.name.slice(0, 1)}</ClientAvatarFallback>
            </ClientAvatar>
          <div>
            <h2>{item.name}</h2>
            <p>{item.description || "这位朋友还没有留下简介"}</p>
            <span className="field-mono">{formatLinkHost(item.url)}</span>
          </div>
          <span aria-hidden>↗</span>
        </AppLink>
        </li>
      ))}
    </ul>
  );
}
