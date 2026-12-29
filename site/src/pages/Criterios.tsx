import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Calculadora } from '../components/Calculadora';
import { Estrato } from '../components/Estrato';
import { InformarErro } from '../components/InformarErro';
import { Quadro } from '../components/Quadro';
import { comPercentis, cortes, DOC_AREA, LISTA_ADERENTES, LISTA_SCOPUS, niveis, quartil } from '../lib/dados';

const RELATORIO = 'https://www.gov.br/capes/pt-br/acesso-a-informacao/acoes-e-programas/avaliacao/sobre-a-avaliacao/areas-avaliacao/sobre-as-areas-de-avaliacao/colegio-de-ciencias-exatas-tecnologicas-e-multidisciplinar/engenharias/EngenhariasIV.pdf/@@display-file/file';
/** Comunicado da CAPES de 20/01/2026: mesma metodologia do ciclo anterior, uso só para 2021-2024 e fim do Qualis em 2025. */
const COMUNICADO = 'https://www.gov.br/capes/pt-br/assuntos/noticias/sobre-o-qualis-periodicos-na-avaliacao-quadrienal-2021-2024';
/** Uma cor por número, só para distinguir. A do fator de impacto é a mesma da página da revista. Contraste mínimo de 4,5 com o texto branco. */
const CORES: Record<string, string> = { 'Fator de impacto': '#003366', JCR: '#1f5fa8', Scopus: '#00737d', Q: '#5b4b9a', A: '#8a6100', E: '#006633' };
/** Nome, o que é e, em letra menor, de onde vem e como entra na conta. */
const ORIGEM = [
  ['Fator de impacto', 'Média de citações que os artigos recentes da revista receberam em um ano.', 'Fonte: Journal Citation Reports (JCR), da Clarivate. São as citações recebidas em 2025 pelos artigos de 2023 e 2024, divididas pelo número desses artigos. Serve de consulta e não entra na conta do estrato, porque varia muito entre áreas.'],
  ['JCR', 'Percentil do fator de impacto: a posição da revista, de 0 a 100, entre as da mesma categoria. Quanto maior, melhor.', 'Fonte: o mesmo JCR. Se a revista está em mais de uma categoria, vale o maior percentil.'],
  ['Scopus', 'Percentil do CiteScore, o indicador de citações da base Scopus. A ideia é a mesma do JCR.', 'Fonte: Scopus, da Elsevier. Também vale o maior percentil entre as categorias.'],
  ['Q', 'Quartil: a posição da revista em quatro faixas, de Q1, a mais alta, a Q4.', 'Estimativa deste site, pelo maior percentil entre Scopus e JCR: Q1 a partir de 75, Q2 a partir de 50, Q3 a partir de 25 e Q4 abaixo disso. O JCR e o Scopus publicam quartis próprios, por categoria, que podem ser diferentes deste.'],
  ['A', 'Estrato pelo percentil: a mesma posição em oito faixas, de A1, a mais alta, a A8.', 'Estimativa deste site, pelos cortes do Qualis 2017-2020, método que a CAPES manteve em 2021-2024. A CAPES não publica estratos por revista neste ciclo.'],
  ['E', 'Estrato da área: a posição depois dos ajustes da Engenharias IV, de E1, a mais alta, a E8.', 'Estimativa deste site, que parte do estrato A e aplica os ajustes do Documento de Área (seção 7.1, pág. 31).'],
];

const PASSOS = [
  ['Veja o percentil da revista', 'Ele mostra a posição dela entre as revistas da mesma categoria. Vale o maior entre Scopus e JCR.'],
  ['Encontre a faixa', 'O percentil é dividido em oito faixas, de A1, a mais alta, a A8.'],
  ['Aplique os ajustes da área', 'O resultado é o estrato E, de E1 a E8. Sem ajuste, ele repete a posição do A: A4 vira E4.'],
];
const SIGLAS = [
  ['Q', 'Posição em quatro faixas. Q1 reúne as 25% mais bem colocadas.', 'Quartis de 25 em 25 pontos, aplicados ao maior percentil.'],
  ['A', 'A mesma posição, em oito faixas. Cada Q corresponde a duas: Q1 é A1 ou A2.', 'Cortes do Qualis 2017-2020, método mantido em 2021-2024.'],
  ['E', 'Posição depois dos ajustes da área.', 'Documento de Área (seção 7.1, págs. 31 e 32).'],
];
const AJUSTES = [
  ['Revista de sociedade científica da área', 'Com excelentes práticas editoriais, vai para o 3º estrato.', 'Seção 7.1, pág. 31'],
  ['Revista de área afim em base nacional, como a SciELO', 'Vai para o 4º estrato.', 'Seção 7.1, pág. 31'],
  ['Tema da revista', 'A área verifica se é de Engenharia Elétrica ou Biomédica.', 'Seção 7.1, pág. 31'],
  ['Número de autores, citações e outros indicadores', 'Podem mudar a posição do artigo. Não entram nesta estimativa.', 'Seção 7.1, pág. 31'],
  ['Más práticas editoriais', 'A publicação é retirada da avaliação, seja qual for o estrato.', 'Seção 7.2, pág. 49'],
];

function Pergunta({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <details>
      <summary className="cursor-pointer px-4 py-3 font-semibold text-accent sm:px-6">{titulo}</summary>
      <div className="px-4 pb-4 sm:px-6">{children}</div>
    </details>
  );
}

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
        <h2 className="text-xl font-bold">O que é cada número e de onde vem</h2>
        <p className="mt-2">São os seis dados que aparecem na tabela de revistas. O fator de impacto e os percentis vêm prontos do JCR e do Scopus. Q, A e E são calculados aqui.</p>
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
      </section>

      <section>
        <h2 className="text-xl font-bold">Como funciona, em três passos</h2>
        <ol className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
          {PASSOS.map(([nome, texto], i) => (
            <li key={nome} className="grid grid-cols-[2rem_1fr] gap-x-3 px-4 py-3 sm:px-6">
              <span aria-hidden="true" className="text-2xl font-bold leading-7 text-accent">{i + 1}</span>
              <span><strong className="block">{nome}</strong> {texto}</span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-xl font-bold">Faça a conta</h2>
        <p className="mt-2">O exemplo já vem preenchido: percentil 55 no Scopus e 40 no JCR. Troque os números ou escolha um ajuste para ver o que muda. Com o de sociedade científica, por exemplo, o resultado sobe de E4 para E3.</p>
        <Calculadora />
      </section>

      <section>
        <h2 className="text-xl font-bold">Qual a diferença entre Q, A e E?</h2>
        <p className="mt-2">São classificações diferentes, e a mesma revista pode ter as três. Uma revista Q1, por exemplo, tende a ficar em E1 ou E2.</p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full border-collapse text-left">
            <thead className="bg-brand text-sm text-white">
              <tr><th scope="col" className="px-4 py-2 sm:px-6">Sigla</th><th scope="col" className="px-4 py-2">O que mostra</th><th scope="col" className="px-4 py-2">De onde vem a regra</th></tr>
            </thead>
            <tbody>
              {SIGLAS.map(([nome, mostra, regra]) => (
                <tr key={nome} className="border-t border-line align-top">
                  <td className="px-4 py-3 sm:px-6"><Etiqueta nome={nome} /></td>
                  <td className="px-4 py-3">{mostra}</td>
                  <td className="px-4 py-3">{regra}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">Faixas do percentil: A1 a A8</h2>
        <p className="mt-2">Percentil 80 significa que a revista está à frente de cerca de 80% das revistas da mesma categoria. O Documento de Área diz que indicadores como JCR e CiteScore posicionam o artigo em oito estratos (seção 7.1, pág. 31), mas não lista os cortes. A estimativa usa os do Qualis 2017-2020 e o maior percentil entre Scopus e JCR, como naquele ciclo. A CAPES informa que a metodologia de 2021-2024, a última do Qualis, <a href={COMUNICADO} className="text-accent underline">foi a mesma</a>.</p>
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
        <h2 className="text-xl font-bold">Ajustes da área: E1 a E8</h2>
        <p className="mt-2">Na estimativa, o ajuste só melhora a posição. Nem todas as revistas tiveram os ajustes verificados.</p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full border-collapse text-left max-sm:text-sm">
            <thead className="bg-brand text-sm text-white">
              <tr><th scope="col" className="px-3 py-2 sm:px-6">Situação</th><th scope="col" className="px-3 py-2 sm:px-4">O que acontece</th><th scope="col" className="px-3 py-2 sm:px-4">Documento de Área</th></tr>
            </thead>
            <tbody>
              {AJUSTES.map(([situacao, efeito, pagina]) => (
                <tr key={situacao} className="border-t border-line align-top">
                  <td className="px-3 py-3 font-semibold sm:px-6">{situacao}</td>
                  <td className="px-3 py-3 sm:px-4">{efeito}</td>
                  <td className="px-3 py-3 sm:px-4">{pagina}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">Perguntas frequentes</h2>
        <div className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
          <Pergunta titulo="O fator de impacto muda o estrato?">
            <p>Não diretamente. O número varia muito entre áreas e não entra na conta. O que entra é o percentil dele no JCR, que mostra a posição da revista dentro da categoria.</p>
          </Pergunta>
          <Pergunta titulo="Quais sociedades científicas recebem o ajuste? Por que a IEEE não?">
            <p>Na estimativa, só as nacionais, como SOBRAEP, SBA e SBrT. O Documento de Área fala em sociedades científicas da área, sem citar quais (seção 7.1, pág. 31). No Qualis 2017-2020, a área deu tratamento próprio aos periódicos das sociedades nacionais e os incluiu no A4 (apresentação listada nas Fontes, págs. 27 e 32). No ciclo atual, o ajuste é para o 3º estrato. O site aplica o nível atual e mantém a ideia de que ele vale para as nacionais, de acordo também com o <a href={RELATORIO} className="text-accent underline">Relatório da Avaliação Quadrienal 2025</a>, que pede tratamento especial para periódicos de sociedades científicas nacionais, porque muitos não aparecem nos indexadores internacionais (pág. 7). Sociedades internacionais, como a IEEE, também são científicas, mas as revistas delas ficam só com a posição do percentil. As práticas editoriais de cada revista não foram avaliadas pelo site.</p>
          </Pergunta>
          <Pergunta titulo="Por que não usar a lista do Qualis 2021-2024?">
            <p>A lista existe e foi a última. A CAPES informa que ela deve ser usada só para artigos publicados de 2021 a 2024 e que o Qualis Periódicos não será utilizado no ciclo 2025-2028 (<a href={COMUNICADO} className="text-accent underline">comunicado de 20/01/2026</a>). Por isso, o estrato que uma revista teve no Qualis pode ser diferente da estimativa deste site.</p>
          </Pergunta>
          <Pergunta titulo="O que é o aviso de revista fora do Scopus?">
            <p>O site avisa quando a revista consta na <a href={LISTA_SCOPUS} className="text-accent underline">lista da Elsevier</a> de títulos que o Scopus deixou de indexar (consulta de dezembro de 2026) e o motivo informado foi um alerta editorial. O aviso não muda o estrato estimado nem afirma que a revista tem más práticas: essa análise cabe à área.</p>
          </Pergunta>
          <Pergunta titulo="Evento e congresso têm estrato?">
            <p>Não neste site. O Documento de Área valoriza eventos organizados por sociedades científicas (seção 7.2, pág. 48), mas não traz regra de estrato para eles. Veja os <Link to="/eventos" className="text-accent underline">eventos mais usados pela área</Link>.</p>
          </Pergunta>
          <Pergunta titulo="O que significa a letra E?">
            <p>O Documento de Área não explica. Ele usa E1 a E8 nas métricas da Engenharias IV (seção 7.1, págs. 31 e 32).</p>
          </Pergunta>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">Fontes</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li><a href={DOC_AREA} className="text-accent underline">Documento de Área de Engenharias IV, 2025-2028</a></li>
          <li><a href={RELATORIO} className="text-accent underline">Relatório de Avaliação de Engenharias IV, Quadrienal 2025</a>, da CAPES</li>
          <li><a href={LISTA_ADERENTES} className="text-accent underline">Lista de periódicos aderentes, 2021-2024</a>, publicada pelo PPEE/UnB</li>
          <li><a href="https://ppee.unb.br/wp-content/uploads/2025/02/Informacoes-sobre-o-Qualis.pdf" className="text-accent underline">Apresentação sobre o Qualis Engenharias IV, 2017-2020</a>, publicada pelo PPEE/UnB</li>
          <li><a href={COMUNICADO} className="text-accent underline">Comunicado sobre o Qualis Periódicos 2021-2024</a>, da CAPES</li>
          <li><a href="https://openalex.org" className="text-accent underline">OpenAlex</a>, para o endereço dos sites das revistas</li>
          <li>Journal Citation Reports, da Clarivate, para o fator de impacto e o percentil do JCR</li>
          <li>Scopus, da Elsevier, para o percentil do CiteScore</li>
          <li>Dados abertos da CAPES sobre a produção dos programas, 2021 a 2024</li>
        </ul>
        <p className="mt-2">
          {comPercentis
            ? 'O fator de impacto e o percentil JCR são da Clarivate, e o percentil Scopus é da Elsevier. Foram consultados em dezembro de 2026.'
            : 'O fator de impacto e os percentis são dados licenciados e não são publicados aqui. Por isso a tabela de revistas mostra só o estrato E das que têm ajuste próprio. Para as demais, consulte o percentil e digite-o na página da revista.'}{' '}
          O JCR pode ser consultado pelo <a href="https://www.periodicos.capes.gov.br" className="text-accent underline">Portal de Periódicos da CAPES</a>, com acesso institucional, e o percentil do CiteScore na <a href="https://www.scopus.com/sources" className="text-accent underline">página de fontes do Scopus</a>.
        </p>
      </section>
      </div>
    </div>
  );
}
