import type { Professor } from '../lib/professores';

/** Link para o currículo na Plataforma Lattes. Não mostra nada quando o currículo não foi confirmado. */
export function LinkLattes({ x }: { x: Pick<Professor, 'nome' | 'lattes'> }) {
  if (!x.lattes) return null;
  return (
    <a href={`https://lattes.cnpq.br/${x.lattes}`} className="inline-block text-sm font-normal text-accent underline">
      Lattes<span className="sr-only"> de {x.nome}</span>
    </a>
  );
}
