import { AppLink } from "@/components/ui/app-link";
import { FieldHeading } from "@/components/layouts/blog/field-heading";

export type TaxonomyIndexItem = {
  id: string;
  name: string;
  slug: string;
  postCount: number;
};

type TaxonomyIndexGridProps = {
  title: string;
  description: string;
  items: TaxonomyIndexItem[];
  emptyMessage: string;
  buildItemHref: (slug: string) => string;
};

export function TaxonomyIndexGrid({
  title,
  description,
  items,
  emptyMessage,
  buildItemHref,
}: TaxonomyIndexGridProps) {
  return (
    <main className="field-shell field-page">
      <FieldHeading label="02 / THE INDEX" title={title} description={description} />
      {items.length ? (
        <ul className="field-taxonomy">
          {items.map((item, index) => (
            <li key={item.id}>
              <AppLink href={buildItemHref(item.slug)}>
                <span aria-hidden className="field-mono">{String(index + 1).padStart(2, "0")}.</span>
                <span className="field-taxonomy__name">{item.name}</span>
                <span className="field-mono">{item.postCount} 篇</span>
                <span aria-hidden>↗</span>
              </AppLink>
            </li>
          ))}
        </ul>
      ) : <p className="field-empty">{emptyMessage}</p>}
    </main>
  );
}
