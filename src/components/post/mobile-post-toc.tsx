"use client";

import { useEffect, useRef } from "react";
import type { MarkdownTocItem } from "@/lib/markdown-toc";
import { PostTableOfContents } from "@/components/post/post-table-of-contents";

export function PostViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    if (!slug) return;
    const key = `post-view-tracked:${slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");

    fetch("/api/post/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
      keepalive: true,
    }).catch(() => {
      // View tracking failure should not affect page rendering.
    });
  }, [slug]);

  return null;
}

export function MobilePostToc({ items }: { items: MarkdownTocItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);

  if (items.length === 0) return null;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="field-toc-trigger"
      >
        <span aria-hidden>≡</span> 目录
      </button>
      <dialog ref={dialog} className="field-dialog field-dialog--toc" aria-labelledby="mobile-toc-title" onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="field-dialog__body">
          <div className="field-dialog__top">
            <h2 id="mobile-toc-title">文章目录</h2>
            <button className="field-icon" type="button" aria-label="关闭目录" onClick={() => dialog.current?.close()}>×</button>
          </div>
          <PostTableOfContents items={items} onSelect={() => dialog.current?.close()} />
        </div>
      </dialog>
    </>
  );
}
