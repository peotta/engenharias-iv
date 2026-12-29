import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Estrato } from '../components/Estrato';
import { InformarErro } from '../components/InformarErro';
import { Quadro } from '../components/Quadro';
import { comPercentis, cortes, DOC_AREA, LISTA_ADERENTES, LISTA_SCOPUS, niveis, quartil } from '../lib/dados';

const RELATORIO = 'https://www.gov.br/capes/pt-br/acesso-a-informacao/acoes-e-programas/avaliacao/sobre-a-avaliacao/areas-avaliacao/sobre-as-areas-de-avaliacao/colegio-de-ciencias-exatas-tecnologicas-e-multidisciplinar/engenharias/EngenhariasIV.pdf/@@display-file/file';
/** Uma cor por número, só para distinguir. A do fator de impacto é a mesma da página da revista. Contraste mínimo de 4,5 com o texto branco. */
const CORES: Record<string, string> = { 'Fator de impacto': '#003366', JCR: '#1f5fa8', Scopus: '#00737d', Q: '#5b4b9a', A: '#8a6100', E: '#006633' };
const ORIGEM = [
  ['Fator de impacto', 'Journal Citation Reports (JCR), da Clarivate, edição com dados de 2025.', 'O JCR divide as citações recebidas em 2025 pelos artigos que a revista publicou em 2023 e 2024 pelo número desses artigos. Serve de consulta e não entra na conta do estrato, porque varia muito entre áreas.'],
  ['JCR', 'Percentil do fator de impacto, no mesmo JCR.', 'Mostra a posição da revista dentro da categoria. Se ela está em mais de uma, vale o maior percentil.'],
  ['Scopus', 'Percentil do CiteScore, da Elsevier.', 'Mesma ideia do JCR, com a base Scopus. Também vale o maior percentil entre as categorias.'],
  ['Q', 'Estimativa deste site, a partir do maior percentil entre Scopus e JCR.', 'Q1 a partir de 75, Q2 a partir de 50, Q3 a partir de 25 e Q4 abaixo disso. O JCR e o Scopus publicam quartis próprios, por categoria, que podem ser diferentes deste.'],
  ['A', 'Estimativa deste site, pelos cortes do Qualis 2017-2020.', 'Usa o mesmo percentil, dividido em oito faixas (item 1). A CAPES não publica estratos por revista neste ciclo.'],
  ['E', 'Estimativa deste site, pelos ajustes do Documento de Área (seção 7.1, pág. 31).', 'Parte do estrato A e aplica os ajustes da área (item 2).'],
];

function Etiqueta({ nome, largura = 'min-w-8 px-2' }: { nome: string; largura?: string }) {
  return <span className={`inline-flex h-7 ${largura} items-center justify-center rounded font-mono text-sm font-bold text-white dark:ring-1 dark:ring-white/25`} style={{ backgroundColor: CORES[nome] }}>{nome}</span>;
}

export function Criterios() {
  useEffect(() => {
    document.title = 'Critérios | Engenharias IV';
  }, []);
  const n = (v: number) => v.toLocaleString('pt-BR');
  return (
    <div className="space-y-8">
      <Quadro
        titulo="Critérios"
        apresentacao={
          <p>
            A CAPES deixou de publicar uma lista de estratos por revista. No ciclo 2025-2028, quem recebe estrato é o artigo, e cada área define os próprios ajustes. Esta página resume o que diz o{' '}
            <a href={DOC_AREA} className="underline">Documento de Área de Engenharias IV</a> e mostra como a estimativa é calculada. Vale para qualquer programa da área.
          </p>
        }
        esquerda={
          <>
            <h2 className="flex flex-wrap items-center gap-1.5 font-semibold"><Etiqueta nome="Q" /> <Etiqueta nome="A" /> <Etiqueta nome="E" /> <span>são estimativas deste site</span></h2>
            <p>São calculadas a partir dos percentis do JCR e do Scopus. Não são classificação oficial da CAPES: a decisão final é da comissão da área.</p>
          </>
        }
        direita={<InformarErro assunto="página de critérios" />}
      />

      <div className="space-y-8">
      <section>
        <h2 className="text-xl font-bold">De onde vem cada número</h2>
        <p className="mt-2">O fator de impacto e os percentis vêm prontos do JCR e do Scopus.</p>
        <dl className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
          {ORIGEM.map(([nome, fonte, conta]) => (
            <div key={nome} className="px-4 py-3 sm:grid sm:grid-cols-[10rem_1fr] sm:gap-x-6 sm:px-6">
              <dt className="mb-2 sm:mb-0 sm:self-center">
                <Etiqueta nome={nome} largura="w-[9.5rem]" />
              </dt>
              <dd><span className="block">{fonte}</span><span className="block text-sm text-muted">{conta}</span></dd>
            </div>
          ))}
        </dl>
        <p className="mt-3"><strong>Exemplo:</strong> uma revista com percentil 55 no Scopus e 40 no JCR usa o 55. Fica em Q2 e A4. Sem ajuste, a estimativa é E4. Se for editada por sociedade científica da área, sobe para E3.</p>
        <p className="mt-2">
          {comPercentis
            ? 'O fator de impacto e o percentil JCR são da Clarivate, e o percentil Scopus é da Elsevier. Foram consultados em dezembro de 2026.'
            : 'O fator de impacto e os percentis são dados licenciados e não são publicados aqui. Por isso a tabela de revistas mostra só o estrato E das que têm ajuste próprio. Para as demais, consulte o percentil e digite-o na página da revista.'}{' '}
          O JCR pode ser consultado pelo <a href="https://www.periodicos.capes.gov.br" className="text-accent underline">Portal de Periódicos da CAPES</a>, com acesso institucional, e o percentil do CiteScore na <a href="https://www.scopus.com/sources" className="text-accent underline">página de fontes do Scopus</a>.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">1. Percentil: estratos A1 a A8</h2>
        <p className="mt-2">Indicadores internacionais, como JCR e CiteScore, posicionam o artigo em oito estratos (seção 7.1, pág. 31). A coluna do quartil mostra a posição equivalente no Scopus e no JCR.</p>
        <p className="mt-2">O Documento de Área não lista os cortes. A estimativa usa os do Qualis 2017-2020 e o maior percentil entre Scopus e JCR, como naquele ciclo.</p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full border-collapse sm:table-fixed text-left">
            <thead className="bg-brand text-white text-sm">
              <tr><th scope="col" className="px-4 py-2 sm:w-52 sm:px-6">Estrato</th><th scope="col" className="px-4 py-2 sm:pl-0">Percentil</th><th scope="col" className="px-4 py-2">Quartil</th></tr>
            </thead>
            <tbody>
              {niveis.map((i) => (
                <tr key={i} className="border-t border-line">
                  <td className="px-4 py-1.5 sm:px-6"><Estrato valor={`A${i}`} /></td>
                  <td className="px-4 tabular-nums sm:pl-0">{i === 8 ? `Abaixo de ${n(cortes[6])}` : `${n(cortes[i - 1])} ou mais`}</td>
                  <td className="px-4"><Estrato valor={quartil(`A${i}`)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">2. Ajustes da área: estratos E1 a E8</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li><strong>Sociedades científicas da área:</strong> artigos em revistas editadas por elas, com excelentes práticas editoriais, vão para o 3º estrato.</li>
          <li><strong>Áreas afins em bases nacionais:</strong> artigos em revistas de bases como a SciELO vão para o 4º estrato.</li>
          <li><strong>Aderência:</strong> a área verifica se o tema da revista é de Engenharia Elétrica ou Biomédica.</li>
          <li><strong>Outros fatores:</strong> número de autores, citações e outros indicadores podem mudar a posição. Não entram nesta estimativa.</li>
        </ul>
        <p className="mt-2">Na estimativa, esses ajustes não rebaixam uma revista que já alcança posição melhor pelo percentil. Sem ajuste, o estrato E repete a posição do A. Nem todas as revistas tiveram os ajustes verificados.</p>
        <p className="mt-2"><strong>Quais sociedades entram na estimativa:</strong> só as nacionais, como SOBRAEP, SBA e SBrT. O Documento de Área fala em sociedades científicas da área, sem citar quais (seção 7.1, pág. 31). O site segue o Qualis 2017-2020 da área, que aplicou o ajuste aos periódicos nacionais (apresentação listada nas Fontes, págs. 27 e 32), e o <a href={RELATORIO} className="text-accent underline">Relatório da Avaliação Quadrienal 2025</a>, que pede tratamento especial para periódicos de sociedades científicas nacionais, porque muitos não aparecem nos indexadores internacionais (pág. 7). Sociedades internacionais, como a IEEE, também são científicas, mas as revistas delas ficam só com a posição do percentil. As práticas editoriais de cada revista não foram avaliadas pelo site.</p>
        <p className="mt-2">Publicações com más práticas editoriais são retiradas da avaliação, seja qual for o estrato (seção 7.2, pág. 49).</p>
        <p className="mt-2"><strong>Revistas fora do Scopus:</strong> o site avisa quando a revista consta na <a href={LISTA_SCOPUS} className="text-accent underline">lista da Elsevier</a> de títulos que o Scopus deixou de indexar (consulta de dezembro de 2026) e o motivo informado foi um alerta editorial. O aviso não muda o estrato estimado nem afirma que a revista tem más práticas: essa análise cabe à área.</p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Qual a diferença entre Q1 e E1?</h2>
        <p className="mt-2">São classificações diferentes, e a mesma revista pode ter as duas.</p>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li><strong>Q1 a Q4 (quartil):</strong> posição da revista em uma categoria do Scopus ou do JCR. Q1 reúne as 25% mais bem colocadas. A revista pode ser Q1 em uma categoria e Q2 em outra.</li>
          <li><strong>A1 a A8:</strong> a mesma ideia de posição, dividida em oito faixas em vez de quatro.</li>
          <li><strong>E1 a E8:</strong> resultado depois dos ajustes da área. São os estratos usados nas métricas da Engenharias IV (seção 7.1, págs. 31 e 32).</li>
        </ul>
        <p className="mt-2">Sem ajuste, uma revista Q1 tende a ficar em E1 ou E2. Já uma revista Q3 pode chegar a E3 se for editada por sociedade científica da área.</p>
        <p className="mt-2">O Documento de Área não explica o significado da letra E.</p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Fontes</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li><a href={DOC_AREA} className="text-accent underline">Documento de Área de Engenharias IV, 2025-2028</a></li>
          <li><a href={RELATORIO} className="text-accent underline">Relatório de Avaliação de Engenharias IV, Quadrienal 2025</a>, da CAPES</li>
          <li><a href={LISTA_ADERENTES} className="text-accent underline">Lista de periódicos aderentes, 2021-2024</a>, publicada pelo PPEE/UnB</li>
          <li><a href="https://ppee.unb.br/wp-content/uploads/2025/02/Informacoes-sobre-o-Qualis.pdf" className="text-accent underline">Apresentação sobre o Qualis Engenharias IV, 2017-2020</a>, publicada pelo PPEE/UnB</li>
          <li><a href="https://openalex.org" className="text-accent underline">OpenAlex</a>, para o endereço dos sites das revistas</li>
          <li>Journal Citation Reports, da Clarivate, para o fator de impacto e o percentil do JCR</li>
          <li>Scopus, da Elsevier, para o percentil do CiteScore</li>
          <li>Dados abertos da CAPES sobre a produção dos programas, 2021 a 2024</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-bold">Eventos e Congressos</h2>
        <p className="mt-2">O Documento de Área valoriza eventos organizados por sociedades científicas (seção 7.2, pág. 48), mas não traz regra de estrato para eles. Por isso este site não atribui estrato a eventos. Veja os <Link to="/eventos" className="text-accent underline">eventos mais usados pela área</Link>.</p>
      </section>
      </div>
    </div>
  );
}
