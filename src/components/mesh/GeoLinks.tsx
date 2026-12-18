interface GeoLink {
  slug: string;
  name: string;
  href: string;
}

interface Props {
  links: GeoLink[];
  currentPath: string;
  locale: string;
  title: string;
}

export default function GeoLinks({ links, currentPath, locale, title }: Props) {
  const filtered = links.filter(l => l.href !== currentPath);
  if (filtered.length === 0) return null;

  return (
    <section className="mb-6">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">{title}</h3>
      <ul className="flex flex-wrap gap-x-5 gap-y-1">
        {filtered.map(l => (
          <li key={l.slug}>
            <a
              href={l.href}
              className="inline-block py-1.5 text-sm text-primary hover:underline underline-offset-2"
            >
              {l.name}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
