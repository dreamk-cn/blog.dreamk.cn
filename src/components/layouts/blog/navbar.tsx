'use client'

import {
  Avatar,
  Button,
  Dropdown,
  SearchField,
} from "@heroui/react";
import { FieldBrand } from "@/components/layouts/blog/field-brand";
import { AppLink } from "@/components/ui/app-link";
import clsx from "clsx";

import { siteConfig } from "@/config/site";
import { ThemeSwitch } from "@/components/theme-switcher";
import { MenuIcon } from '@/components/icons';
import { signOut, useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export const NavBarUser = () => {
  const { data: session } = useSession()
  const router = useRouter();

  return (
    <Dropdown>
      <Dropdown.Trigger>
        <Avatar
          color="accent"
          size="md"
          className="cursor-pointer hover:bg-default-100 data-[pressed]:bg-default-100"
        >
          {session?.user?.image ? (
            <Avatar.Image src={session.user.image} alt="" />
          ) : null}
          <Avatar.Fallback>{session?.user?.name?.slice(0, 1) ?? "?"}</Avatar.Fallback>
        </Avatar>
      </Dropdown.Trigger>
      <Dropdown.Popover>
        <Dropdown.Menu
          aria-label="用户菜单操作"
          disabledKeys={["profile", ...(session?.user?.role === 'ADMIN' ? [] : ["dashboard"])]}
        >
          <Dropdown.Item id="profile" textValue="profile">
            <div className="flex flex-col items-center justify-center gap-2 text-text-base">
              <div className="flex justify-between">
                <p>用户名：</p>
                <p>{session?.user?.name}</p>
              </div>
              <p>{session?.user?.email}</p>
            </div>
          </Dropdown.Item>
          <Dropdown.Item
            id="account"
            textValue="account"
            className="text-text-muted"
            onAction={() => router.push("/account")}
          >
            账号设置
          </Dropdown.Item>
          <Dropdown.Item
            id="dashboard"
            textValue="dashboard"
            className={clsx("text-text-muted", session?.user?.role === 'ADMIN' ? '' : 'hidden')}
            onAction={() => router.push('/admin/dashboard')}
          >
            控制台
          </Dropdown.Item>
          <Dropdown.Item id="signout" textValue="signout" className="text-text-muted" onAction={() => signOut()}>
            退出登录
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

export const Navbar = () => {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [searchValue, setSearchValue] = useState("");
  const searchDialog = useRef<HTMLDialogElement>(null);
  const menuDialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function openWithShortcut(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey) || event.altKey || event.isComposing) return;
      event.preventDefault();
      menuDialog.current?.close();
      if (!searchDialog.current?.open) searchDialog.current?.showModal();
      searchInput.current?.focus();
    }
    window.addEventListener("keydown", openWithShortcut);
    return () => window.removeEventListener("keydown", openWithShortcut);
  }, []);

  const handleSearchSubmit = (value: string) => {
    const keyword = value.trim();
    const params = new URLSearchParams();
    if (keyword) params.set("keyword", keyword);
    searchDialog.current?.close();
    router.push(`/posts${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const navLinks = (mobile = false) => siteConfig.navItems
    .filter((item) => mobile || item.href !== "/")
    .map((item) => (
      <li key={item.href}>
        <AppLink
          href={item.href}
          aria-current={pathname === item.href ? "page" : pathname.startsWith(`${item.href}/`) ? "location" : undefined}
          onClick={mobile ? () => menuDialog.current?.close() : undefined}
        >
          {item.label}
        </AppLink>
      </li>
    ));

  return (
    <header className="field-nav">
      <div className="field-shell field-nav__inner">
        <FieldBrand />
        <nav className="field-nav__desktop" aria-label="站点导航"><ul>{navLinks()}</ul></nav>
        <div className="field-nav__actions">
          <Button variant="ghost" className="field-icon field-search-trigger" aria-label="打开站内搜索" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" onPress={() => {
            searchDialog.current?.showModal();
            searchInput.current?.focus();
          }}>
            <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></svg>
            <kbd aria-hidden className="field-mono">Ctrl / ⌘ K</kbd>
          </Button>
          <ThemeSwitch className="field-icon" />
          <div className="field-nav__auth">
            {session ? <NavBarUser /> : <AppLink className="field-login" href="/auth/signin">登录<span aria-hidden> ↗</span></AppLink>}
          </div>
          <Button variant="ghost" className="field-icon field-menu-trigger" aria-label="打开导航菜单" aria-haspopup="dialog" onPress={() => menuDialog.current?.showModal()}>
            <MenuIcon color="current" size={20} />
          </Button>
        </div>
      </div>
      <dialog ref={searchDialog} className="field-dialog" aria-labelledby="field-search-title" onClick={(event) => {
        if (event.target === event.currentTarget) searchDialog.current?.close();
      }}>
        <div className="field-dialog__body">
          <div className="field-dialog__top">
            <span className="field-kicker">QUICK FIND / 索引</span>
            <Button className="field-icon" variant="ghost" aria-label="关闭搜索" onPress={() => searchDialog.current?.close()}>×</Button>
          </div>
          <h2 id="field-search-title">站内搜索</h2>
          <SearchField variant="secondary" aria-label="站内搜索" value={searchValue} onChange={setSearchValue} onSubmit={handleSearchSubmit}>
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input ref={searchInput} placeholder="输入文章标题或正文关键词…" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <div className="field-dialog__bottom">
            <span><kbd>Enter</kbd> 搜索 <kbd>Esc</kbd> 关闭</span>
            <Button variant="primary" onPress={() => handleSearchSubmit(searchValue)}>搜索 <span aria-hidden>↗</span></Button>
          </div>
        </div>
      </dialog>
      <dialog ref={menuDialog} className="field-dialog field-dialog--menu" aria-labelledby="field-menu-title" onClick={(event) => {
        if (event.target === event.currentTarget) menuDialog.current?.close();
      }}>
        <div className="field-dialog__body">
          <div className="field-dialog__top">
            <h2 id="field-menu-title">站点导航</h2>
            <Button className="field-icon" variant="ghost" aria-label="关闭导航菜单" onPress={() => menuDialog.current?.close()}>×</Button>
          </div>
          <nav aria-label="移动端导航"><ul>{navLinks(true)}</ul></nav>
          <div className="field-dialog__bottom">
            {session ? (
              <>
                <AppLink href="/account" onClick={() => menuDialog.current?.close()}>账号设置</AppLink>
                {session.user?.role === "ADMIN" && <AppLink href="/admin/dashboard" onClick={() => menuDialog.current?.close()}>控制台</AppLink>}
                <Button variant="ghost" onPress={() => signOut()}>退出登录</Button>
              </>
            ) : <AppLink href="/auth/signin" onClick={() => menuDialog.current?.close()}>登录 ↗</AppLink>}
          </div>
        </div>
      </dialog>
    </header>
  );
};
