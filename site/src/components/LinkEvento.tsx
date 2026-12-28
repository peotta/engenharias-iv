import type { Evento } from '../lib/dados';

const LINK: Record<string, string> = { evento: 'Site do evento', sociedade: 'Site da organização', anais: 'Anais' };

export function LinkEvento({ e }: { e: Evento }) {
  if (!e.site) return <span className="text-muted">Sem link</span>;
  return (
    <a href={e.site} className="font-semibold text-accent underline">
      {LINK[e.tipoLink] ?? `Site da ${e.tipoLink}`}
      <span className="sr-only"> ({e.sigla})</span>
    </a>
  );
}
