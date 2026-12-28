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

export function PorAno({ anos }: { anos: Record<string, number> }) {
  return (
    <table className="mt-3 w-full border-collapse rounded-lg border border-line bg-surface text-center tabular-nums">
      <caption className="mb-1 text-left text-sm text-muted">Registros por ano</caption>
      <thead className="bg-brand text-white text-sm">
        <tr>{Object.keys(anos).map((a) => <th key={a} scope="col" className="py-1.5">{a}</th>)}</tr>
      </thead>
      <tbody>
        <tr>{Object.entries(anos).map(([a, n]) => <td key={a} className="py-2">{n}</td>)}</tr>
      </tbody>
    </table>
  );
}
