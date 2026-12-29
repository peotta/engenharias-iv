import type { ReactNode } from 'react';

type Coluna = { chave: string; total: number; cor: string };
type Props = {
  titulo: string; apresentacao: ReactNode; rodape?: ReactNode;
  /** Como o leitor de tela anuncia a coluna: "Nota 7: 7 programas". */
  prefixo?: string; um: string; varios: string;
  /** Base da porcentagem. Pode ser maior que a soma das colunas, quando há itens sem classificação. */
  base: number;
  colunas: Coluna[]; escolhidas: string[]; alternar: (chave: string) => void; limpar: () => void; textoLimpar: string;
};

/** Gráfico de colunas em que cada coluna é também o botão que filtra a tabela da página. Usado em Programas (nota) e Revistas (estrato E). */
export function ColunasFiltro({ titulo, apresentacao, rodape, prefixo = '', um, varios, base, colunas, escolhidas, alternar, limpar, textoLimpar }: Props) {
  const maior = Math.max(1, ...colunas.map((x) => x.total));
  const parte = (n: number) => (n > 0 && n / base < 0.01 ? '<1%' : `${base ? Math.round((100 * n) / base) : 0}%`);
  return (
    <section aria-labelledby="grafico-filtro" className="rounded-lg border border-line bg-surface px-3 py-3 sm:px-4">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div>
          <h2 id="grafico-filtro" className="font-semibold">{titulo}</h2>
          <p className="text-sm text-muted">{apresentacao}</p>
        </div>
        {escolhidas.length > 0 && (
          <button type="button" onClick={limpar} className="min-h-9 rounded-lg border border-line bg-surface px-3 text-sm font-semibold hover:bg-surface2">{textoLimpar}</button>
        )}
      </div>
      <div role="group" aria-label={titulo} className="mt-2 flex gap-1 sm:gap-3">
        {colunas.map(({ chave, total, cor }) => {
          const marcada = escolhidas.includes(chave);
          return (
            <button
              key={chave}
              type="button"
              aria-pressed={marcada}
              aria-label={`${prefixo}${chave}: ${total} ${total === 1 ? um : varios}`}
              disabled={!total && !marcada}
              onClick={() => alternar(chave)}
              className={`min-w-0 flex-1 rounded-lg border px-0.5 pb-2 pt-1 enabled:hover:bg-surface2 sm:px-1 ${marcada ? 'border-accent ring-1 ring-accent' : 'border-transparent'}`}
            >
              <span className={`flex h-32 flex-col items-center justify-end ${escolhidas.length && !marcada ? 'opacity-40' : ''}`}>
                <strong className="tabular-nums">{total}</strong>
                <span className="hidden text-xs text-muted sm:block">{parte(total)}</span>
                {/* A coluna mais alta deixa 2,75rem livres para os números. Valor pequeno fica com ao menos 2px, para não sumir. */}
                {total > 0 && <span className="min-h-0.5 w-full max-w-20 rounded-t dark:ring-1 dark:ring-white/25" style={{ height: `calc((100% - 2.75rem) * ${total / maior})`, backgroundColor: cor }} />}
              </span>
              <span className="flex justify-center border-t border-line pt-1.5">
                <span className="flex h-7 w-full max-w-10 items-center justify-center rounded font-mono text-sm font-bold text-white" style={{ backgroundColor: cor }}>{chave}</span>
              </span>
            </button>
          );
        })}
      </div>
      {rodape && <p className="mt-2 text-sm text-muted">{rodape}</p>}
    </section>
  );
}
