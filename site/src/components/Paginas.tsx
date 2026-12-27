import type { RefObject } from 'react';

const botao = 'min-h-11 min-w-24 rounded-lg bg-brand px-3 sm:min-w-28 sm:px-4 font-semibold text-white hover:opacity-90 disabled:cursor-default disabled:border disabled:border-line disabled:bg-surface disabled:text-muted disabled:opacity-60 dark:border dark:border-line';

/** Voltar à esquerda e Avançar à direita. Ao trocar de página, a tela volta ao começo da tabela, abaixo do que fica fixo no topo. */
export function Paginas({ pagina, total, porPagina, mudar, tabela, fixo }: { pagina: number; total: number; porPagina: number; mudar: (n: number) => void; tabela: RefObject<HTMLDivElement | null>; fixo: number }) {
  const ultima = Math.ceil(total / porPagina);
  if (ultima < 2) return null;
  function ir(n: number) {
    mudar(n);
    if (tabela.current) window.scrollTo({ top: tabela.current.getBoundingClientRect().top + window.scrollY - fixo });
  }
  return (
    <nav aria-label="Páginas da tabela" className="flex items-center justify-between gap-3">
      <button type="button" disabled={pagina <= 1} onClick={() => ir(pagina - 1)} className={botao}>Voltar</button>
      <p role="status" className="whitespace-nowrap text-center text-sm tabular-nums">
        <span className="block font-semibold">{(pagina - 1) * porPagina + 1} a {Math.min(pagina * porPagina, total)} de {total}</span>
        <span className="text-muted">Página {pagina} de {ultima}</span>
      </p>
      <button type="button" disabled={pagina >= ultima} onClick={() => ir(pagina + 1)} className={botao}>Avançar</button>
    </nav>
  );
}
