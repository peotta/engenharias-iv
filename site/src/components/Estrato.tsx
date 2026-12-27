/** Etiqueta do estrato. O texto sempre traz o código, a cor só reforça a posição. */
export function Estrato({ valor, grande = false }: { valor: string | null; grande?: boolean }) {
  const tam = grande ? 'h-12 min-w-14 text-xl' : 'h-7 min-w-10 text-sm';
  if (!valor) {
    return (
      <span className={`inline-flex ${tam} items-center justify-center rounded border border-dashed border-line px-2 text-muted`}>
        <span aria-hidden="true">-</span>
        <span className="sr-only">sem estimativa</span>
      </span>
    );
  }
  const n = Number(valor[1]);
  const cor = n <= 2 ? 'bg-accent text-accent-ink border-accent' : n <= 4 ? 'border-accent text-accent' : 'border-line text-ink';
  return <span className={`inline-flex ${tam} items-center justify-center rounded border px-2 font-mono font-bold ${cor}`}>{valor}</span>;
}
