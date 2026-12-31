import lista from '../generated/professores.json';
import porLinha from '../generated/temas.json';

/** Docente permanente em 2024. Quem atua em mais de um programa aparece uma vez, com todos eles. bolsa: nível da bolsa de produtividade vigente (dados/bolsas-cnpq.csv), com DT antes quando é a de desenvolvimento tecnológico, vazia quando não tem. lattes: código confirmado, vazio quando não foi. origem e consulta: página do programa e data em que foi lida, com a categoria quando ela informa, só no vínculo incluído por ela, que não consta na base de 2024. */
export type Professor = { n: number; nome: string; bolsa: string; lattes: string; programas: { codigo: string; linhas: string[]; origem?: string; consulta?: string; categoria?: string }[] };

export const professores = lista as unknown as Professor[];

const temasDaLinha: Record<string, string[]> = porLinha;

/** Temas em que o site agrupa as linhas de pesquisa (dados/linhas-temas.csv). Uma linha pode ter mais de um. */
export const temasDe = (linhas: string[]) => [...new Set(linhas.flatMap((l) => temasDaLinha[l] ?? ['Outros']))];

/** Quantos docentes do programa têm bolsa de produtividade vigente. */
export const bolsistasNo = (codigo: string) => professores.filter((x) => x.bolsa && x.programas.some((v) => v.codigo === codigo)).length;

/** Quantos professores do programa vieram da página dele, e não da base da CAPES de 2024. */
export const incluidosNo = (codigo: string) => professores.filter((x) => x.programas.some((v) => v.codigo === codigo && v.origem)).length;
