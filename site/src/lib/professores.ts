import lista from '../generated/professores.json';

/** Docente permanente em 2024. Quem atua em mais de um programa aparece uma vez, com todos eles. bolsa: categoria de produtividade do CNPq, vazia quando não tem. lattes: código confirmado, vazio quando não foi. origem e consulta: página do programa e data em que foi lida, com a categoria quando ela informa, só no vínculo incluído por ela, que não consta na base de 2024. */
export type Professor = { n: number; nome: string; bolsa: string; lattes: string; programas: { codigo: string; linhas: string[]; origem?: string; consulta?: string; categoria?: string }[] };

export const professores = lista as unknown as Professor[];

/** Quantos professores do programa vieram da página dele, e não da base da CAPES de 2024. */
export const incluidosNo = (codigo: string) => professores.filter((x) => x.programas.some((v) => v.codigo === codigo && v.origem)).length;
