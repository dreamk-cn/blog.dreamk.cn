import type { ReactNode } from "react";

type FieldHeadingProps = {
  label: string;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
};

export function FieldHeading({ label, title, description, children }: FieldHeadingProps) {
  return (
    <header className="field-page-heading">
      <p className="field-kicker">{label}</p>
      <h1>{title}</h1>
      {description && <p className="field-page-heading__description">{description}</p>}
      {children}
    </header>
  );
}
