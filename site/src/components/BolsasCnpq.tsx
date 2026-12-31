import { professores } from '../lib/professores';

/** Níveis da bolsa de produtividade, do mais alto para o de entrada. Os cinco últimos são os antigos, que valem até a bolsa terminar. */
const NIVEIS: [string, string][] = [
  ['SR', 'Sênior. Líder e referência na área, com longa trajetória nos níveis mais altos. Dura até 5 anos.'],
  ['A', 'Nível mais alto. Substitui 1A e 1B. Dura até 5 anos.'],
  ['B', 'Nível intermediário. Substitui 1C e 1D. Dura até 4 anos.'],
  ['C', 'Porta de entrada. Substitui o 2, por dedução deste site. Dura até 3 anos.'],
  ['1A', 'Antigo, o mais alto. Equivale ao A.'],
  ['1B', 'Antigo. Equivale ao A.'],
  ['1C', 'Antigo. Equivale ao B.'],
  ['1D', 'Antigo. Equivale ao B.'],
  ['2', 'Antigo, de entrada. Equivale ao C.'],
];
const CNPQ = 'https://www.gov.br/cnpq/pt-br';
const FONTES: [string, string][] = [
  ['Bolsas em Curso', 'http://plsql1.cnpq.br/divulg/RESULTADO_PQ_102003.curso'],
  ['Chamada 18/2024', `${CNPQ}/chamadas/todas-as-chamadas/chamadas-2024/chamada-ndeg-18-2024/anexo-4-18-2024.pdf`],
  ['nota técnica do painel de bolsas', `${CNPQ}/acesso-a-informacao/dados-abertos/paineis-de-dados/Nota_TcnicaPainel_Bolsas_PQ_SR_DT_Junho_2016.pdf`],
];
const quantos = (bolsa: string) => professores.filter((x) => x.bolsa === bolsa).length;
const bolsistas = professores.filter((x) => x.bolsa).length;
const dt = professores.filter((x) => x.bolsa.startsWith('DT')).length;
const semNivel = quantos('PQ');
const celula = 'px-2 py-1.5 sm:px-3';

export function BolsasCnpq() {
  return (
    <details className="rounded-lg border border-line bg-surface">
      <summary className="cursor-pointer px-4 py-3 font-semibold text-accent sm:px-6">Bolsa CNPq: total de bolsistas e o que significa cada sigla</summary>
      <div className="space-y-4 border-t border-line px-4 py-3 sm:px-6">
        <p>
          <strong>{bolsistas} dos {professores.length.toLocaleString('pt-BR')} docentes desta lista têm bolsa de produtividade do CNPq</strong> ({Math.round((100 * bolsistas) / professores.length)}%), em 31/12/2026. A bolsa reconhece quem se destaca entre os pares da área. O comitê de cada área sugere o nível, com critérios próprios.
        </p>
        <div className="grid gap-x-8 gap-y-4 lg:grid-cols-[3fr_2fr]">
          <table className="w-full border-collapse self-start text-left">
            <caption className="sr-only">Níveis da bolsa e número de docentes em cada um</caption>
            <thead className="bg-brand text-sm text-white">
              <tr>{['Nível', 'Significado', 'PQ', 'DT'].map((c) => <th key={c} scope="col" className={celula}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {NIVEIS.map(([nivel, texto]) => (
                <tr key={nivel} className="border-t border-line align-top">
                  <th scope="row" className={`${celula} font-semibold`}>{nivel}</th>
                  <td className={celula}>{texto}</td>
                  <td className={celula}>{quantos(nivel)}</td>
                  <td className={celula}>{nivel === 'SR' ? '' : quantos(`DT ${nivel}`)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-line bg-surface2 font-semibold">
                <th scope="row" colSpan={2} className={celula}>Total: {bolsistas} bolsistas</th>
                <td className={celula}>{bolsistas - dt}</td>
                <td className={celula}>{dt}</td>
              </tr>
            </tfoot>
          </table>
          <div className="space-y-3">
            <p><strong>PQ e DT são dois tipos de bolsa:</strong> PQ é a de Produtividade em Pesquisa, voltada à produção científica. DT é a de Produtividade em Desenvolvimento Tecnológico e Extensão Inovadora, voltada a tecnologia e inovação.</p>
            <p>PQ e DT são modalidades diferentes, e uma não está acima da outra. O nível só se compara dentro do mesmo tipo.</p>
            <p><strong>Como ler a sigla:</strong> as duas usam os mesmos níveis, e só a PQ tem o Sênior. Na lista, a PQ aparece só com o nível: A, B ou C. A DT leva as letras DT antes do nível: DT A, DT B ou DT C. Os níveis antigos seguem a mesma regra: 1D é PQ, e DT 1D é DT.</p>
            <p><strong>Por que há dois tipos de nível:</strong> em 2024, o CNPq trocou os níveis 1A, 1B, 1C, 1D e 2 por A, B e C. Quem ainda não renovou a bolsa continua com o nível antigo.</p>
            {semNivel > 0 && <p>O total de PQ inclui {semNivel === 1 ? 'uma bolsa' : `${semNivel} bolsas`} em que o Lattes não informa o nível. {semNivel === 1 ? 'Ela aparece' : 'Elas aparecem'} como PQ.</p>}
            <p><strong>De onde vem:</strong> do selo de bolsista no currículo Lattes. Para quem está sem link do Lattes, da lista Bolsas em Curso do CNPq. Bolsas de outros tipos não entram.</p>
          </div>
        </div>
        <p className="text-sm text-muted">Fontes, do CNPq: Plataforma Lattes, {FONTES.map(([nome, url], i) => <span key={url}>{i > 0 && (i === FONTES.length - 1 ? ' e ' : ', ')}<a href={url} className="underline">{nome}</a></span>)}. Consulta em 31/12/2026.</p>
      </div>
    </details>
  );
}
