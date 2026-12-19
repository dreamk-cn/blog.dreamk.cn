import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { buildCanonical, buildNoIndexRobots } from "@/lib/seo";
import { SignInClient } from "./signin-client";

export const metadata: Metadata = {
  title: "登录",
  description: `登录或注册 ${siteConfig.name} 博客账号。`,
  alternates: buildCanonical("/auth/signin"),
  robots: buildNoIndexRobots(),
};

export default function SignIn() {
  return (
    <div className="field-auth__grid">
      <header className="field-auth__cover">
        <p className="field-kicker"><span aria-hidden>✳</span> DREAMK / READER ACCESS</p>
        <div>
          <p aria-hidden className="field-auth__display">Field<br />Notes<span>.</span></p>
          <p className="field-auth__cover-copy">记录构建、拆解与重做。</p>
        </div>
        <svg className="field-auth__diagram" viewBox="0 0 300 128" fill="none" aria-hidden="true">
          <path d="M1 64h298M150 0v128M30 0v128M270 0v128M1 16h298M1 112h298" stroke="currentColor" opacity=".22" />
          <path d="M30 64 90 16l60 48 60 48 60-48M30 64l60 48 60-48 60-48 60 48" stroke="currentColor" />
          <circle cx="150" cy="64" r="48" stroke="currentColor" opacity=".5" strokeDasharray="2 5" />
          <circle cx="150" cy="64" r="4" fill="currentColor" />
        </svg>
      </header>
      <section className="field-auth__panel" aria-labelledby="signin-title">
        <div className="field-auth__intro">
          <p className="field-kicker">01 / YOUR ACCOUNT</p>
          <h1 id="signin-title">登录或注册</h1>
          <p>登录梦刻账号，参与文章讨论。</p>
        </div>
        <SignInClient />
      </section>
    </div>
  );
}
