import { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { InformarErro } from '../components/InformarErro';
import { Quadro } from '../components/Quadro';
import { DOC_AREA, totais } from '../lib/dados';

const SECOES = [
  ['/revistas', 'Revistas', `${totais.revistas} revistas aderentes à área, com percentil, fator de impacto, estrato estimado e o cálculo explicado. Nos filtros, mais ${totais.foraDaLista} não aderentes, sem o estrato E.`],
  ['/eventos', 'Eventos', `${totais.eventos} eventos e congressos em que os programas mais publicam, com organização, link e quem publica em cada um. Eventos não recebem estrato.`],
  ['/programas', 'Programas', `${totais.programas} programas de pós-graduação, com nota da CAPES, linhas de pesquisa, seleção e as revistas e os eventos em que mais publicam.`],
  ['/professores', 'Docentes', `${(totais.professores + totais.professoresIncluidos).toLocaleString('pt-BR')} docentes: ${totais.professores.toLocaleString('pt-BR')} permanentes da base da CAPES de 2024 e ${totais.professoresIncluidos.toLocaleString('pt-BR')} incluídos pela página do programa, informação mais atualizada. Busca por nome, tema, UF e programa.`],
  ['/ciberseguranca', 'Cibersegurança', 'Seleção de revistas, eventos e programas ligados ao tema, detalhado por ser a área de pesquisa do responsável pelo site.'],
  ['/criterios', 'Critérios', 'As regras da área, a origem de cada número e as fontes usadas.'],
];

/** Resumo do que fazem os programas de coleta/. Cada item: dado, fonte e como foi obtido. */
const METODO = [
  ['Revistas', 'dados abertos da CAPES, 2021 a 2024, e lista de aderentes publicada pelo PPEE/UnB', 'Foram reunidos os artigos declarados pelos 97 programas da área. Os registros foram agrupados por ISSN, para juntar as versões impressa e eletrônica, e cruzados com a lista de periódicos aderentes.'],
  ['Percentil Scopus', 'Scopus, da Elsevier', 'Consulta automática, revista por revista, pelo ISSN. Vale o ano mais recente do CiteScore e o maior percentil entre as categorias da revista.'],
  ['JCR e fator de impacto', 'Journal Citation Reports, da Clarivate', 'Dados exportados do JCR e ligados às revistas pelo ISSN. Também vale o maior percentil entre as categorias.'],
  ['Estratos Q, A e E', 'Documento de Área e Qualis 2017-2020', 'Calculados por este site, com as mesmas regras para todas as revistas. O cálculo de cada uma aparece na página dela.'],
  ['Eventos', 'dados abertos da CAPES, 2021 a 2024', 'A CAPES não padroniza os nomes dos eventos. As variações foram reunidas pela sigla e pelo nome, e por isso as contagens são aproximadas. Entram os eventos científicos usados por 5 ou mais programas. Organização e links foram pesquisados à parte.'],
  ['Programas', 'planilha de resultados da CAPES, dados abertos e páginas dos programas', 'As notas vêm da planilha da Avaliação Quadrienal, de maio de 2026. Cursos, linhas de pesquisa e total de docentes são de 2024, e os totais de estudantes, de 2021 a 2024. Coordenação, seleção e contato foram consultados na página de cada programa.'],
  ['Docentes', 'dados abertos da CAPES, 2024, páginas dos programas e Plataforma Lattes', 'Docentes permanentes de cada programa em 2024. Quem está só na página do programa entra à parte, com a fonte indicada. A linha de pesquisa é a dos projetos de que cada um participa. Só entram nome, programa, linhas, bolsa de produtividade e o link do Lattes, quando citado pela instituição e confirmado pelo nome no currículo. A metodologia completa está na página Docentes. Documento, nascimento e nacionalidade ficam de fora.'],
  ['Sites das revistas', 'OpenAlex', 'Os endereços foram testados um a um. Só entram os que abriram na página da revista ou são de editora conhecida. Alguns foram corrigidos à mão.'],
];

export function Inicio() {
  const { search } = useLocation();
  useEffect(() => {
    document.title = 'Engenharias IV: periódicos no ciclo 2025-2028';
  }, []);
  // A lista de revistas ficava neste endereço: links antigos com busca ou filtro continuam valendo.
  if (search) return <Navigate to={`/revistas${search}`} replace />;
  return (
    <div className="space-y-8">
      <Quadro
        titulo="Sobre este site"
        apresentacao={
          <>
          <p>
            Engenharias IV é a área da CAPES que reúne os programas de pós-graduação em Engenharia Elétrica e Engenharia Biomédica. O propósito deste site é juntar em um só lugar informações que hoje estão espalhadas: onde a área publica, como as revistas se posicionam e como são os programas.
          </p>
          <p className="mt-3">Um projeto do <a href="https://peotta.github.io/" className="font-semibold underline">Prof. Dr. Laerte Peotta de Melo</a>.</p>
          </>
        }
        esquerda={
          <>
            <h2 className="font-semibold">Por que foi criado</h2>
            <p>
              A CAPES deixou de publicar uma lista de estratos por revista. No ciclo 2025-2028, quem recebe estrato é o artigo, com ajustes definidos por cada área. Ficou mais difícil saber como uma revista tende a ser considerada. Este site estima essa posição a partir do <a href={DOC_AREA} className="text-accent underline">Documento de Área</a> e mostra a conta.
            </p>
          </>
        }
        direita={
          <>
            <h2 className="font-semibold">O que este site não é</h2>
            <p>Não é um site oficial nem tem vínculo com a CAPES. Os estratos são estimativas: a decisão final é da comissão da área.</p>
          </>
        }
      />

      <section aria-labelledby="secoes">
        <h2 id="secoes" className="text-xl font-bold">O que você encontra aqui</h2>
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {SECOES.map(([para, nome, texto]) => (
            <li key={para}>
              <Link to={para} className="grid gap-x-6 px-4 py-3 hover:bg-surface2 sm:grid-cols-[10rem_1fr] sm:px-6">
                <span className="font-semibold text-accent underline underline-offset-2">{nome}</span>
                <span>{texto}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold">Para quem serve</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li><strong>Docentes e estudantes:</strong> escolher onde publicar.</li>
            <li><strong>Candidatos:</strong> conhecer os programas de mestrado e doutorado.</li>
            <li><strong>Coordenações:</strong> consultar os critérios da área e o que os programas publicam.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-bold">Quem faz</h2>
          <p className="mt-2">Projeto independente do <a href="https://peotta.github.io/" className="text-accent underline">Prof. Dr. Laerte Peotta de Melo</a>, com apoio de IA generativa na programação, na coleta de dados públicos e na redação, sob sua revisão e responsabilidade. O cálculo dos estratos não usa IA. O código e os dados abertos estão no <a href="https://github.com/peotta/engenharias-iv" className="text-accent underline">GitHub</a>.</p>
        </section>
      </div>

      <section aria-labelledby="metodologia">
        <h2 id="metodologia" className="text-xl font-bold">Como os dados foram obtidos</h2>
        <p className="mt-2">Coleta feita em dezembro de 2026, por programas de computador e consulta a páginas oficiais. As fontes do cálculo dos estratos estão em <Link to="/criterios" className="text-accent underline">Critérios</Link>.</p>
        <dl className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {METODO.map(([dado, fonte, texto]) => (
            <div key={dado} className="grid gap-x-6 gap-y-1 px-4 py-3 sm:grid-cols-[10rem_1fr] sm:px-6">
              <dt className="font-semibold">{dado}</dt>
              <dd>
                <span className="block text-sm text-muted">Fonte: {fonte}</span>
                {texto}
              </dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-5 font-semibold">Limites</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>Os números de artigos e trabalhos são registros declarados pelos programas. Um trabalho com autores de dois programas conta duas vezes.</li>
          <li>As subáreas das revistas, as sociedades científicas e a seleção de Cibersegurança são classificação deste site.</li>
          <li>Coordenação e seleção dos programas mudam com frequência. Confirme na página do programa.</li>
        </ul>
        <div className="mt-3"><InformarErro assunto="página inicial" /></div>
      </section>
    </div>
  );
}
