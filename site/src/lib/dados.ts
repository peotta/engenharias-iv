import bruto from '../generated/dados.json';

export type Passo = { titulo: string; detalhe: string; fonte: string };
export type Revista = {
  id: string;
  nome: string;
  issn: string[];
  subarea: string;
  sociedade: string;
  aderente: boolean | null;
  /** Estrato garantido pelos ajustes da área, sem contar o percentil. */
  piso: number | null;
  registros: number;
  distintos: number;
  programas: number;
  brasil: number;
  anos: Record<string, number>;
  estratoA: string | null;
  estratoE: string | null;
  passos: Passo[];
  alertas: string[];
};

const dados = bruto as unknown as { cortes: number[]; interpretacoes: string[]; comPercentis: boolean; revistas: Revista[] };

export const { cortes, interpretacoes, comPercentis, revistas } = dados;
export const subareas = [...new Set(revistas.map((r) => r.subarea).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
export const niveis = [1, 2, 3, 4, 5, 6, 7, 8];
export const DOC_AREA =
  'https://www.gov.br/capes/pt-br/acesso-a-informacao/acoes-e-programas/avaliacao/sobre-a-avaliacao/areas-avaliacao/sobre-as-areas-de-avaliacao/colegio-de-ciencias-exatas-tecnologicas-e-multidisciplinar/engenharias/engenharias-iv/eng4-docarea.pdf/@@display-file/file';

export const pct = (r: Revista) => `${Math.round((100 * r.registros) / r.brasil)}%`;
export const textoAderencia = (a: boolean | null) => (a ? 'Aderente' : 'Fora da lista');

/** Mesma conta de regras/area14.py: posição pelo percentil e ajuste da área como piso. */
export function simular(percentil: number, piso: number | null) {
  const a = cortes.findIndex((c) => percentil >= c) + 1;
  return { a, e: piso ? Math.min(a, piso) : a };
}

const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Todas as palavras devem aparecer no nome, na sociedade, na subárea ou no ISSN (com ou sem hífen). */
export function combina(r: Revista, busca: string) {
  const alvo = semAcento([r.nome, r.sociedade, r.subarea, ...r.issn, ...r.issn.map((i) => i.replace('-', ''))].join(' '));
  return semAcento(busca).split(/\s+/).every((p) => alvo.includes(p));
}
