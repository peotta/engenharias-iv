/** Da nota 7 à 1, na mesma escala de cores dos estratos. Contraste mínimo de 4,5 com o texto branco. */
export const CORES_NOTA = ['#006633', '#3f7d20', '#00737d', '#1f5fa8', '#5b4b9a', '#b04a12', '#a32638'];

export function Nota({ n, grande = false }: { n: number; grande?: boolean }) {
  return (
    <span className={`inline-flex items-center justify-center rounded px-2 font-mono font-bold text-white ${grande ? 'h-11 min-w-14 text-xl' : 'h-7 min-w-10 text-sm'}`} style={{ backgroundColor: CORES_NOTA[7 - n] }}>{n}</span>
  );
}
