import Footer from "@/components/layouts/blog/footer";
import { Navbar } from "@/components/layouts/blog/navbar";
import "@/styles/blog.css";

/** build 时不连库预渲染；首次访问后再通过 unstable_cache 写入 Data Cache */
export const dynamic = "force-dynamic";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="field-site">
      <a href="#main-content" className="field-skip">跳到正文</a>
      <Navbar />
      <div id="main-content" tabIndex={-1} className="field-content">{children}</div>
      <Footer />
    </div>
  );
}
