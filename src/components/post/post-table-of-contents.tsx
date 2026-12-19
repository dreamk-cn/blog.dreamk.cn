"use client";

import type { MarkdownTocItem } from "@/lib/markdown-toc";
import { usePostTocActive } from "@/components/post/post-toc-active-context";

export function PostTableOfContents({ items, className = "", onSelect }: { items: MarkdownTocItem[]; className?: string; onSelect?: () => void }) {
  const tocCtx = usePostTocActive();
  const activeId = tocCtx?.activeId ?? null;
  const setActiveId = tocCtx?.setActiveId;

  if (items.length === 0) {
    return null;
  }

  return (
    <nav aria-label="文章目录" className={className}>
      <ul className="space-y-1.5 text-sm">
        {items.map((item, index) => {
          const isActive = activeId !== null && item.id === activeId;
          return (
            <li key={`${item.id}-${index}`} style={{ paddingLeft: `${Math.max(0, item.level - 2) * 12}px` }}>
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`block border-l py-1.5 pl-2 pr-1 transition-colors ${
                  isActive
                    ? "border-current font-medium text-[var(--field-link)]"
                    : "border-transparent text-text-muted hover:text-[var(--field-link)]"
                }`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  const el = document.getElementById(item.id);
                  if (!el) return;

                  e.preventDefault();
                  onSelect?.();
                  el.tabIndex = -1;
                  el.focus({ preventScroll: true });
                  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                  el.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" });
                  window.history.replaceState(null, "", `#${encodeURIComponent(item.id)}`);

                  if (setActiveId) {
                    setActiveId(item.id);
                  }
                }}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
