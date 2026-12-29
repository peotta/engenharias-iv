export function Dados({ titulo, linhas }: { titulo: string; linhas: [string, string, string?][] }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">{titulo}</h2>
      <dl className="divide-y divide-line rounded-lg border border-line bg-surface">
        {linhas.map(([t, v, nota]) => (
          <div key={t} className="flex flex-wrap justify-between gap-x-4 px-4 py-2.5">
            <dt className="text-muted">{t}</dt>
            <dd className="font-semibold">{v}</dd>
            {nota && <dd className="w-full text-sm text-muted">{nota}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}
