import Link from "next/link";

export function PageHead({
  crumbs,
  overline,
  title,
  lede,
  children,
}: {
  crumbs: { href?: string; label: string }[];
  overline?: string;
  title: string;
  lede?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="crumbs__item">
              <span aria-hidden="true">/</span>
              {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>
        {overline && <p className="overline overline--light">{overline}</p>}
        <h1 className="h1">{title}</h1>
        {lede && <p className="lede lede--light">{lede}</p>}
        {children}
      </div>
    </div>
  );
}
