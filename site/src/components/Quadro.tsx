import type { ReactNode } from 'react';

/** Quadro do topo de todas as páginas: faixa azul com título e apresentação e, embaixo, até dois blocos de aviso. */
export function Quadro({ titulo, apresentacao, lado, esquerda, direita, rodape }: { titulo: string; apresentacao?: ReactNode; lado?: ReactNode; esquerda?: ReactNode; direita?: ReactNode; rodape?: ReactNode }) {
  return (
    <section aria-labelledby="titulo-pagina" className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-brand sm:flex-nowrap px-4 py-5 text-white sm:px-6 sm:py-6">
        <div>
          <h1 id="titulo-pagina" className="text-2xl font-bold [overflow-wrap:anywhere] sm:text-3xl">{titulo}</h1>
          {apresentacao && <div className="mt-2">{apresentacao}</div>}
        </div>
        {lado && <div className="shrink-0 rounded-lg bg-surface px-4 py-3 text-center text-ink">{lado}</div>}
      </div>
      {esquerda && (
        <div className={`grid text-[0.9375rem] ${direita ? 'md:grid-cols-[3fr_2fr]' : ''}`}>
          <div className="space-y-2 bg-[color-mix(in_srgb,var(--m1)_6%,transparent)] px-4 py-4 sm:px-6">{esquerda}</div>
          {direita && <div className="space-y-2 border-t border-line bg-[color-mix(in_srgb,var(--m2)_7%,transparent)] px-4 py-4 sm:px-6 md:border-l md:border-t-0">{direita}</div>}
        </div>
      )}
      {rodape && <div className="border-t border-line px-4 py-3 text-sm sm:px-6">{rodape}</div>}
    </section>
  );
}
