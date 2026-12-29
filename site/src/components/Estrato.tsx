/** Uma cor por posição, do 1º ao 8º estrato. Todas têm contraste mínimo de 4,5 com o texto branco. */
export const CORES = ['#006633', '#3f7d20', '#00737d', '#1f5fa8', '#5b4b9a', '#8a6100', '#b04a12', '#a32638'];

/** Etiqueta do estrato (A1, E3) ou do quartil (Q2). O texto sempre traz o código, a cor só reforça a posição. */
export function Estrato({ valor, grande = false, vazio = 'sem estimativa' }: { valor: string | null; grande?: boolean; vazio?: string }) {
  const tam = grande ? 'h-12 min-w-14 text-xl' : 'h-7 min-w-10 text-sm';
  if (!valor) {
    return (
      <span className={`inline-flex ${tam} items-center justify-center rounded border border-dashed border-line px-2 text-muted`}>
        <span aria-hidden="true">-</span>
        <span className="sr-only">{vazio}</span>
      </span>
    );
  }
  // Cada quartil cobre dois estratos e usa a cor do primeiro: Q1 a do A1, Q2 a do A3.
  const n = valor[0] === 'Q' ? Number(valor[1]) * 2 - 1 : Number(valor[1]);
  return <span className={`inline-flex ${tam} items-center justify-center rounded px-2 font-mono font-bold text-white`} style={{ backgroundColor: CORES[n - 1] }}>{valor}</span>;
}
