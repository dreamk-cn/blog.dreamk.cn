import { AppLink } from "@/components/ui/app-link";

export function FieldBrand() {
  return (
    <AppLink className="field-brand" href="/" aria-label="DreamK 梦刻首页">
      <span className="field-brand__mark" aria-hidden>dk<span>.</span></span>
      <span className="field-brand__word" aria-hidden>dreamk<span>.</span><small>FIELD NOTES</small></span>
    </AppLink>
  );
}
