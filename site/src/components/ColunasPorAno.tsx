/** Colunas com os registros de cada ano, a partir do zero, com o número em cima. Usado nas páginas de revista e de evento. */
export function ColunasPorAno({ anos }: { anos: Record<string, number> }) {
  const dados = Object.entries(anos);
  const maior = Math.max(1, ...dados.map(([, n]) => n));
  return (
    <figure className="mt-3">
      <figcaption className="mb-1 text-sm text-muted">Registros por ano</figcaption>
      <div className="rounded-lg border border-line bg-surface px-4 pb-2 pt-3" role="img" aria-label={`Gráfico de colunas: ${dados.map(([a, n]) => `${a}, ${n}`).join('; ')}.`}>
        <div className="flex h-40 border-b border-line" aria-hidden="true">
          {dados.map(([a, n]) => (
            <div key={a} className="flex flex-1 flex-col items-center justify-end">
              <span className={`font-semibold leading-6 tabular-nums ${n ? '' : 'text-muted'}`}>{n.toLocaleString('pt-BR')}</span>
              {/* A coluna mais alta deixa 1,5rem livre para o número. Valor pequeno fica com ao menos 2px, para não sumir. */}
              {n > 0 && <span className="min-h-0.5 w-3/5 max-w-16 rounded-t bg-[var(--m1)]" style={{ height: `calc((100% - 1.5rem) * ${n / maior})` }} />}
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex text-center text-sm tabular-nums text-muted" aria-hidden="true">
          {dados.map(([a]) => <span key={a} className="flex-1">{a}</span>)}
        </div>
      </div>
    </figure>
  );
}
