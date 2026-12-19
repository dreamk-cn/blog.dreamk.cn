import { siteConfig } from "@/config/site";
import { AppLink } from "@/components/ui/app-link";

export default function Footer() {
  return (
    <footer className="field-footer">
      <div className="field-shell">
        <div className="field-footer__top">
          <div>
            <p className="field-kicker">END OF TRANSMISSION / 每次迭代，留下一点痕迹</p>
            <AppLink className="field-footer__brand" href="/">dreamk<span>.</span></AppLink>
          </div>
          <nav aria-label="页脚导航" className="field-footer__links">
            <AppLink href="/about">关于梦刻 <span aria-hidden>↗</span></AppLink>
            <AppLink href="/links">友情链接 <span aria-hidden>↗</span></AppLink>
            <AppLink href={siteConfig.links.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden>↗</span></AppLink>
          </nav>
        </div>
        <div className="field-footer__bottom field-mono">
          <span>DESIGNED TO BE TAKEN APART.</span>
          <AppLink target="_blank" rel="noreferrer" href="https://beian.miit.gov.cn">{siteConfig.ICP}</AppLink>
        </div>
      </div>
    </footer>
  );
}