import bruto from '../generated/dados.json';

export type Passo = { titulo: string; detalhe: string; fonte: string };
export type Revista = {
  id: string;
  nome: string;
  issn: string[];
  subarea: string;
  site: string | null;
  sociedade: string;
  aderente: boolean | null;
  /** Estrato garantido pelos ajustes da área, sem contar o percentil. */
  piso: number | null;
  registros: number;
  distintos: number;
  programas: number;
  brasil: number;
  anos: Record<string, number>;
  /** Ausente quando a revista não tem percentil ou o site é gerado com --sem-percentis. */
  percentis?: { scopus: number | null; jcr: number | null; fator: number | null };
  estratoA: string | null;
  estratoE: string | null;
  passos: Passo[];
  alertas: string[];
  foraScopus: { ano: number; motivo: string } | null;
};

/** Listas de títulos que o Scopus deixou de cobrir: a oficial, mais recente, e a que ainda informava o motivo. */
export const LISTA_SCOPUS = 'https://www.elsevier.com/products/scopus/content/content-policy-and-selection';
export const LISTA_SCOPUS_MOTIVO = 'https://www.library.unimas.my/images/2026/research/Scopus_Discontinued%20titles_as%20of%20Nov%202025.pdf';

export type Evento = { sigla: string; nome: string; organizacao: string; site: string | null; tipoLink: string; abrangencia: string; registros: number; programas: number };

const dados = bruto as unknown as { cortes: number[]; comPercentis: boolean; revistas: Revista[]; eventos: Evento[] };

export const { cortes, comPercentis, revistas, eventos } = dados;
export const subareas = [...new Set(revistas.map((r) => r.subarea).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
export const niveis = [1, 2, 3, 4, 5, 6, 7, 8];
export const DOC_AREA =
  'https://www.gov.br/capes/pt-br/acesso-a-informacao/acoes-e-programas/avaliacao/sobre-a-avaliacao/areas-avaliacao/sobre-as-areas-de-avaliacao/colegio-de-ciencias-exatas-tecnologicas-e-multidisciplinar/engenharias/engenharias-iv/eng4-docarea.pdf/@@display-file/file';

export const pct = (r: Revista) => `${Math.round((100 * r.registros) / r.brasil)}%`;
export const textoAderencia = (a: boolean | null) => (a ? 'Aderente' : 'Fora da lista');

/** Quartil equivalente ao estrato A: A1 e A2 são Q1, A3 e A4 são Q2, e assim por diante. */
export const quartil = (estratoA: string | null) => (estratoA ? `Q${Math.ceil(Number(estratoA[1]) / 2)}` : null);

/** Mesma conta de regras/area14.py: posição pelo percentil e ajuste da área como piso. */
export function simular(percentil: number, piso: number | null) {
  const a = cortes.findIndex((c) => percentil >= c) + 1;
  return { a, e: piso ? Math.min(a, piso) : a };
}

export const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Todas as palavras devem aparecer no nome, na sociedade, na subárea ou no ISSN (com ou sem hífen). */
export function combina(r: Revista, busca: string) {
  const alvo = semAcento([r.nome, r.sociedade, r.subarea, ...r.issn, ...r.issn.map((i) => i.replace('-', ''))].join(' '));
  return semAcento(busca).split(/\s+/).every((p) => alvo.includes(p));
}
