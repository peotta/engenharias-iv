import resumo from '../generated/resumo.json';

export type Passo = { titulo: string; detalhe: string; fonte: string };
export type Revista = {
  id: string;
  nome: string;
  issn: string[];
  subarea: string;
  sociedade: string;
  aderente: boolean | null;
  registros: number;
  programas: number;
  brasil: number;
  /** Ausente quando a revista não tem percentil ou o site é gerado com --sem-percentis. */
  percentis?: { scopus: number | null; jcr: number | null; fator: number | null };
  estratoA: string | null;
  estratoE: string | null;
  foraScopus: { ano: number; motivo: string } | null;
};
/** Todos os programas com página no site que publicaram ali, do maior para o menor. semPagina soma os demais da base. */
export type QuemPublica = { publicam: { codigo: string; registros: number }[]; semPagina: { programas: number; registros: number } };
export type DetalheRevista = QuemPublica & {
  site: string | null;
  /** Estrato garantido pelos ajustes da área, sem contar o percentil. */
  piso: number | null;
  distintos: number;
  anos: Record<string, number>;
  passos: Passo[];
  alertas: string[];
};

/** Listas de títulos que o Scopus deixou de cobrir: a oficial, mais recente, e a que ainda informava o motivo. */
export const LISTA_SCOPUS = 'https://www.elsevier.com/products/scopus/content/content-policy-and-selection';
export const LISTA_SCOPUS_MOTIVO = 'https://www.library.unimas.my/images/2026/research/Scopus_Discontinued%20titles_as%20of%20Nov%202025.pdf';

/** Referente à avaliação de 2021-2024. Não é exaustiva. */
export const LISTA_ADERENTES = 'https://ppee.unb.br/wp-content/uploads/2026/11/Periodicos_aderentes_considerados_na_avaliaA7A3o_2025_v2.pdf';

export type Evento = { sigla: string; nome: string; organizacao: string; site: string | null; tipoLink: string; abrangencia: string; registros: number; programas: number };
export type DetalheEvento = QuemPublica & { completos: number; anos: Record<string, number> };

type PorAno = (number | null)[];

/** Nota oficial da CAPES. "anterior" é a dos dados abertos até 2024; "A" é programa aprovado, ainda sem nota de avaliação. */
export type Programa = { codigo: string; nome: string; sigla: string; ies: string; uf: string; nivel: string; associativo: boolean; anterior: string; nota: number; cidade: string;
  areas: { nome: string; linhas: string[] }[] };
export type DetalhePrograma = { rede: string; inicio: number; docentes: number; produtividade: number;
  /** Cada lista traz os quatro anos, de 2021 a 2024, com nulo antes do início do curso. meses é a mediana até o título, nula também quando houve menos de cinco titulados. */
  cursos: { nome: string; inicio: number; desativacao: boolean; novos: PorAno; matriculados: PorAno; titulados: PorAno; meses: PorAno }[];
  /** Lidos no site do programa. Vazio quando não foi confirmado. */
  site: string; coordenacao: string; coordenacaoUrl: string; selecao: string; selecaoUrl: string; email: string; aviso: string;
  /** Artigos de 2021 a 2024. revistas traz as dez mais usadas; id é nulo quando a revista não tem página no site. */
  porEstrato: PorEstrato; artigos: number; totalRevistas: number; revistas: { id: string | null; nome: string; registros: number; estratoA: string | null; estratoE: string | null }[];
  /** Trabalhos de 2021 a 2024 só nos eventos da página Eventos. eventos traz os dez mais usados. */
  trabalhos: number; totalEventos: number; eventos: { sigla: string; registros: number }[];
};

/** Registros de artigos por estrato E, do E1 ao E8. Cada lista traz os quatro anos, de 2021 a 2024. semDado: revista aderente sem estimativa. foraDaLista: revista fora da lista de aderentes. */
export type PorEstrato = { estratos: number[][]; semDado: number[]; foraDaLista: number[] };

/** Seleção do tema, em dados/ciberseguranca.csv. linha indica linha de pesquisa; sem ela, houve projeto em 2024. */
export type Ciber = { revistas: string[]; outras: { issn: string; nome: string; registros: number; programas: number }[]; eventos: string[];
  internacionais: { sigla: string; nome: string; site: string }[]; programas: { codigo: string; texto: string; linha: boolean }[] };

export const { cortes, comPercentis } = resumo;
/** Quantos itens há em cada lista, sem precisar carregá-las. */
export const totais = { revistas: resumo.revistas, foraDaLista: resumo.foraDaLista, eventos: resumo.eventos, programas: resumo.programas, professores: resumo.professores, professoresIncluidos: resumo.professoresIncluidos };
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

export function mudanca(p: Programa) {
  if (p.anterior === 'A') return 'Primeira nota';
  const d = p.nota - Number(p.anterior);
  return d > 0 ? 'Subiu' : d < 0 ? 'Caiu' : 'Manteve';
}
