import type { ReactNode } from 'react';
import { professores } from '../lib/professores';

/** Categorias da bolsa de Produtividade em Pesquisa como aparecem na base da CAPES de 2024, do nível mais alto para o mais baixo. */
const SIGLAS: [string, string][] = [
  ['SR', 'Sênior. Líder e referência na área. Exige 20 anos na categoria 1, ou 15 anos nos níveis 1A ou 1B. Dura até 5 anos.'],
  ['1A', 'Nível mais alto da categoria 1. Dura até 5 anos.'],
  ['1B', 'Segundo nível da categoria 1. Dura até 4 anos.'],
  ['1C', 'Terceiro nível da categoria 1. Dura até 4 anos.'],
  ['1D', 'Nível de entrada da categoria 1, que exigia cerca de 8 anos de doutorado. Dura até 4 anos.'],
  ['2', 'Porta de entrada da bolsa. Exigia cerca de 3 anos de doutorado. Dura até 3 anos.'],
];
const NIVEIS: [string, string, string][] = [
  ['A', '1A e 1B', '5 anos'],
  ['B', '1C e 1D', '4 anos'],
  ['C', '2 (dedução deste site)', '3 anos'],
];
const CNPQ = 'https://www.gov.br/cnpq/pt-br';
const FONTES: [string, string][] = [
  ['Chamada 18/2024', `${CNPQ}/chamadas/todas-as-chamadas/chamadas-2024/chamada-ndeg-18-2024/anexo-4-18-2024.pdf`],
  ['nota técnica do painel de bolsas', `${CNPQ}/acesso-a-informacao/dados-abertos/paineis-de-dados/Nota_TcnicaPainel_Bolsas_PQ_SR_DT_Junho_2016.pdf`],
  ['chamada de 2023, em cópia da UEL', 'https://pos.uel.br/ppenf/wp-content/uploads/2023/07/Chamada-PQ-2023-2.pdf'],
];
const quantos = (sigla: string) => professores.filter((x) => x.bolsa === sigla).length;
const bolsistas = professores.filter((x) => x.bolsa).length;
const daCapes = professores.filter((x) => x.programas.some((v) => !v.origem)).length;

function Tabela({ legenda, colunas, linhas, total }: { legenda: string; colunas: string[]; linhas: ReactNode[][]; total?: number }) {
  return (
    <table className="w-full border-collapse self-start text-left">
      <caption className="mb-1.5 text-left font-semibold">{legenda}</caption>
      <thead className="bg-brand text-sm text-white">
        <tr>{colunas.map((c) => <th key={c} scope="col" className="px-2 py-1.5 sm:px-3">{c}</th>)}</tr>
      </thead>
      <tbody>
        {linhas.map(([sigla, ...resto], i) => (
          <tr key={i} className="border-t border-line align-top">
            <th scope="row" className="px-2 py-1.5 font-semibold sm:px-3">{sigla}</th>
            {resto.map((v, j) => <td key={j} className="px-2 py-1.5 sm:px-3">{v}</td>)}
          </tr>
        ))}
      </tbody>
      {total !== undefined && (
        <tfoot>
          <tr className="border-t-2 border-line bg-surface2 font-semibold">
            <th scope="row" colSpan={colunas.length - 1} className="px-2 py-1.5 sm:px-3">Total de bolsistas</th>
            <td className="px-2 py-1.5 sm:px-3">{total}</td>
          </tr>
        </tfoot>
      )}
    </table>
  );
}

export function BolsasCnpq() {
  return (
    <details className="rounded-lg border border-line bg-surface">
      <summary className="cursor-pointer px-4 py-3 font-semibold text-accent sm:px-6">Bolsa CNPq: o que significa cada sigla</summary>
      <div className="space-y-4 border-t border-line px-4 py-3 sm:px-6">
        <p>A bolsa de Produtividade em Pesquisa do CNPq reconhece pesquisadores que se destacam entre os pares da área. O comitê de cada área sugere o nível, com critérios próprios. Na base da CAPES de 2024, a mais recente usada aqui, <strong>{bolsistas} dos {daCapes.toLocaleString('pt-BR')} docentes permanentes são bolsistas</strong> ({Math.round((100 * bolsistas) / daCapes)}%).</p>
        <div className="grid gap-x-8 gap-y-5 lg:grid-cols-[3fr_2fr]">
          <Tabela legenda="Siglas desta lista, da mais alta para a de entrada" colunas={['Sigla', 'Significado', 'Docentes']} linhas={SIGLAS.map(([s, t]) => [s, t, quantos(s)])} total={bolsistas} />
          <div className="space-y-3">
            <Tabela legenda="Níveis em vigor desde 2024" colunas={['Nível', 'Níveis antigos', 'Dura até']} linhas={NIVEIS} />
            <p>Em 2024, o CNPq trocou os cinco níveis por três. O Sênior continua à parte. A lista mantém as siglas antigas porque é assim que estão na base da CAPES. Quem foi reavaliado depois pode ter mudado de nível.</p>
          </div>
        </div>
        <p className="text-sm text-muted">Os tempos de doutorado são os da chamada de 2023. Fontes, do CNPq: {FONTES.map(([nome, url], i) => <span key={url}>{i > 0 && (i === FONTES.length - 1 ? ' e ' : ', ')}<a href={url} className="underline">{nome}</a></span>)}. Consulta em 31/12/2026.</p>
      </div>
    </details>
  );
}
