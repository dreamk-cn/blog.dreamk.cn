import { FieldBrand } from "@/components/layouts/blog/field-brand";
import { ThemeSwitch } from "@/components/theme-switcher";
import { AppLink } from "@/components/ui/app-link";
import "@/styles/blog.css";
import "@/styles/auth.css";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="field-site field-auth">
      <header className="field-auth__header">
        <div className="field-shell field-auth__nav">
          <FieldBrand />
          <div className="field-auth__nav-actions">
            <ThemeSwitch className="field-icon" />
            <AppLink href="/" className="field-auth__back">
              <span aria-hidden>←</span> 返回首页
            </AppLink>
          </div>
        </div>
      </header>
      <main className="field-shell field-auth__main">
        {children}
      </main>
      <footer className="field-shell field-auth__footer field-kicker">
        <span>DREAMK / FIELD NOTES</span>
        <span>ACCOUNT ACCESS / 账号入口</span>
      </footer>
    </div>
  );
}
