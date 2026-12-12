import { hasPlaceholders, SITE } from "@/lib/site";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-4 leading-relaxed [&_a]:text-brand [&_a]:underline [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-3 [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:text-[0.95rem]">
      {hasPlaceholders && (
        <p className="card border-amber-400 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          Entwurf: Angaben in [eckigen Klammern] werden vor dem Start ergänzt.
        </p>
      )}
      <h1 className="text-3xl font-extrabold">{title}</h1>
      {children}
      <p className="mt-6 text-sm text-muted">Stand: {SITE.legalUpdated}</p>
    </article>
  );
}

export function Address() {
  return (
    <p>
      {SITE.ownerName}
      <br />
      {SITE.street}
      <br />
      {SITE.city}
      <br />
      {SITE.country}
      <br />
      E-Mail: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
    </p>
  );
}
