type Props = {
  /** Nulo aparece como n/d, sem coluna. */
  anos: Record<string, number | null>;
  titulo?: string;
  /** Mais baixo e sem borda, para vários gráficos lado a lado. */
  compacto?: boolean;
};

/** Colunas com o valor de cada ano, a partir do zero, com o número em cima. Usado nas páginas de revista, de evento e de programa. */
export function ColunasPorAno({ anos, titulo = 'Registros por ano', compacto = false }: Props) {
  const dados = Object.entries(anos);
  const maior = Math.max(1, ...dados.map(([, n]) => n ?? 0));
  const texto = (n: number | null) => n?.toLocaleString('pt-BR') ?? 'n/d';
  return (
    <figure className={compacto ? '' : 'mt-3'}>
      <figcaption className={`mb-1 text-sm ${compacto ? 'font-semibold' : 'text-muted'}`}>{titulo}</figcaption>
      <div className={compacto ? '' : 'rounded-lg border border-line bg-surface px-4 pb-2 pt-3'} role="img" aria-label={`Gráfico de colunas. ${titulo}: ${dados.map(([a, n]) => `${a}, ${texto(n)}`).join('; ')}.`}>
        <div className={`flex border-b border-line ${compacto ? 'h-28' : 'h-40'}`} aria-hidden="true">
          {dados.map(([a, n]) => (
            <div key={a} className="flex flex-1 flex-col items-center justify-end">
              <span className={`leading-6 tabular-nums ${n ? 'font-semibold' : 'text-muted'} ${n === null ? 'text-sm' : ''}`}>{texto(n)}</span>
              {/* A coluna mais alta deixa 1,5rem livre para o número. Valor pequeno fica com ao menos 2px, para não sumir. */}
              {n !== null && n > 0 && <span className="min-h-0.5 w-3/5 max-w-16 rounded-t bg-[var(--m1)]" style={{ height: `calc((100% - 1.5rem) * ${n / maior})` }} />}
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
