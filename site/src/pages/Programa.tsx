import { useEffect, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArtigosPorEstrato } from '../components/ArtigosPorEstrato';
import { ColunasPorAno } from '../components/ColunasPorAno';
import { Estrato } from '../components/Estrato';
import { InformarErro } from '../components/InformarErro';
import { Nota } from '../components/Nota';
import { ProfessoresDoPrograma } from '../components/ProfessoresDoPrograma';
import { Quadro } from '../components/Quadro';
import brutos from '../generated/programas-detalhes.json';
import { comPercentis, mudanca, type DetalhePrograma } from '../lib/dados';
import { eventos, paginaEvento } from '../lib/eventos';
import { bolsistasNo, incluidosNo } from '../lib/professores';
import { programas } from '../lib/programas';
import { NaoEncontrada } from './NaoEncontrada';

const detalhes = brutos as unknown as Record<string, DetalhePrograma>;

const caixa = 'rounded-lg border border-line bg-surface';
const Externo = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} className="break-words font-semibold text-accent underline">{children}</a>
);

export function Programa() {
  const { codigo } = useParams();
  const item = programas.find((x) => x.codigo === codigo);
  useEffect(() => {
    if (item) document.title = `${item.sigla}: ${item.nome} | Engenharias IV`;
  }, [item]);
  if (!item) return <NaoEncontrada />;
  const p = { ...item, ...detalhes[item.codigo] };

  const vazio = <span className="text-muted">Não confirmado</span>;
  const contato: [string, ReactNode][] = [
    ['Site', p.site ? <Externo href={p.site}>{new URL(p.site).hostname.replace(/^www\./, '')}</Externo> : vazio],
    ['Coordenação', p.coordenacao ? <>{p.coordenacao}{p.coordenacaoUrl && <> <a href={p.coordenacaoUrl} className="whitespace-nowrap text-sm font-normal text-accent underline">ver fonte</a></>}</> : vazio],
    ['E-mail', p.email ? <Externo href={`mailto:${p.email}`}>{p.email}</Externo> : vazio],
  ];
  const incluidos = incluidosNo(p.codigo);
  const sobre: [string, ReactNode][] = [
    ['Cidade', `${p.cidade}, ${p.uf}`],
    ['Instituição', p.rede === 'Particular' ? 'Particular' : `Pública ${p.rede.toLowerCase()}`],
    ['Início do programa', p.inicio],
    [incluidos ? 'Docentes permanentes (CAPES, 2024)' : 'Docentes permanentes', p.docentes],
    ...(incluidos ? [['Incluídos pela página do programa', incluidos] as [string, ReactNode]] : []),
    ['Com bolsa de produtividade do CNPq (31/12/2026)', bolsistasNo(p.codigo)],
    ['Nota anterior', p.anterior === 'A' ? 'Sem nota de avaliação' : `${p.anterior} (${mudanca(p).toLowerCase()})`],
    ['Código na CAPES', p.codigo],
  ];

  return (
    <article className="space-y-6">
      <Link to="/programas" className="inline-block font-semibold text-accent underline-offset-2 hover:underline">
        Todos os programas
      </Link>
      <Quadro
        titulo={`${p.sigla}: ${p.nome}`}
        apresentacao={
          <>
            <p>{p.ies}{p.associativo && ', coordenadora de programa em forma associativa'}</p>
            <p>{p.nivel}</p>
          </>
        }
        lado={
          <>
            <p className="mb-1 text-sm text-muted">Nota CAPES</p>
            <Nota n={p.nota} grande />
          </>
        }
      />

      {p.aviso && <p className="rounded-lg border border-warn bg-surface p-4"><strong className="text-warn">Atenção:</strong> {p.aviso}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-xl font-bold">Como entrar</h2>
            <div className={`${caixa} space-y-2 p-4`}>
              <p>{p.selecao || 'Não encontramos um resumo da forma de ingresso. Consulte o edital ou a secretaria.'}</p>
              {(p.selecaoUrl || p.site) && <p><Externo href={p.selecaoUrl || p.site}>{p.selecaoUrl ? 'Página de seleção e editais' : 'Site do programa'}</Externo></p>}
              <p className="text-sm text-muted">Resumo da página de seleção e de editais recentes. Prazos, vagas e bolsas mudam a cada edital. Vale o que estiver no edital vigente.</p>
            </div>
          </section>
          <Dados titulo="Contato" linhas={contato} />
        </div>
        <Dados titulo="Sobre o programa" linhas={sobre} />
      </div>

      <section>
        <h2 className="mb-3 text-xl font-bold">Linhas de pesquisa</h2>
        <div className={p.areas.length > 1 ? 'gap-6 lg:columns-2' : ''}>
          {p.areas.map((a) => (
            <div key={a.nome} className={`${caixa} mb-4 break-inside-avoid p-4 last:mb-0`}>
              <h3 className="font-semibold">{a.nome || 'Sem área de concentração informada'}</h3>
              <ul className={`mt-1 list-disc pl-5 ${p.areas.length > 1 ? '' : 'gap-10 lg:columns-2'}`}>
                {a.linhas.map((l) => <li key={l}>{l}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">Linhas com projeto informado à CAPES em 2024, agrupadas por área de concentração. O programa pode ter outras.</p>
      </section>

      <ProfessoresDoPrograma key={p.codigo} codigo={p.codigo} site={p.site} />

      {p.artigos > 0 && <ArtigosPorEstrato dados={p.porEstrato} total={p.artigos} />}

      <div className={`grid gap-6 ${p.revistas.length && p.eventos.length ? 'lg:grid-cols-2' : ''}`}>
        {p.revistas.length > 0 && (
          <section>
            <h2 className="text-xl font-bold">Revistas em que mais publica</h2>
            <p className="mb-3 mt-1 text-sm text-muted">
              {p.totalRevistas > p.revistas.length ? `As ${p.revistas.length} revistas mais usadas, de ${p.totalRevistas.toLocaleString('pt-BR')}` : `As ${p.totalRevistas} revistas usadas`}, entre os {p.artigos.toLocaleString('pt-BR')} registros de artigos de 2021 a 2024.
            </p>
            <div className={caixa}>
              <table className="w-full border-collapse text-left">
                <thead className="bg-brand text-white text-sm">
                  <tr>
                    <th scope="col" className="px-3 py-2 sm:px-4">Revista</th>
                    <th scope="col" className="px-2 py-2 text-center">Registros</th>
                    {comPercentis && <th scope="col" className="px-2 py-2 text-center">A</th>}
                    <th scope="col" className="px-2 py-2 pr-3 text-center sm:pr-4">E</th>
                  </tr>
                </thead>
                <tbody>
                  {p.revistas.map((r) => (
                    <tr key={r.nome} className="border-t border-line">
                      <th scope="row" className="px-3 py-2 font-normal [overflow-wrap:anywhere] sm:px-4">
                        {r.id ? <Link to={`/revista/${r.id}`} className="font-semibold text-accent underline-offset-2 hover:underline">{r.nome}</Link> : r.nome}
                      </th>
                      <td className="px-2 text-center tabular-nums">{r.registros}</td>
                      {comPercentis && <td className="px-2 text-center"><Estrato valor={r.estratoA} /></td>}
                      <td className="px-2 pr-3 text-center sm:pr-4"><Estrato valor={r.estratoE} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-muted">{comPercentis && 'A é a posição pelo percentil. '}E é a estimativa com os ajustes da área. Os dois são calculados por este site e não são oficiais. Traço em E indica revista fora da lista de aderentes ou sem dado para estimar. O uso não mede a qualidade do programa.</p>
          </section>
        )}
        {p.eventos.length > 0 && (
          <section>
            <h2 className="text-xl font-bold">Eventos em que mais publica</h2>
            <p className="mb-3 mt-1 text-sm text-muted">
              {p.totalEventos > p.eventos.length ? `Os ${p.eventos.length} eventos mais usados, de ${p.totalEventos}` : p.totalEventos === 1 ? 'O único evento usado' : `Os ${p.totalEventos} eventos usados`}, entre os {p.trabalhos.toLocaleString('pt-BR')} {p.trabalhos === 1 ? 'registro de trabalho' : 'registros de trabalhos'} de 2021 a 2024.
            </p>
            <div className={caixa}>
              <table className="w-full border-collapse text-left">
                <thead className="bg-brand text-white text-sm">
                  <tr>
                    <th scope="col" className="px-3 py-2 sm:px-4">Evento</th>
                    <th scope="col" className="px-2 py-2 pr-3 text-center sm:pr-4">Registros</th>
                  </tr>
                </thead>
                <tbody>
                  {p.eventos.map((x) => {
                    const e = eventos.find((y) => y.sigla === x.sigla)!;
                    return (
                      <tr key={x.sigla} className="border-t border-line">
                        <th scope="row" className="px-3 py-2 font-normal [overflow-wrap:anywhere] sm:px-4">
                          <Link to={paginaEvento(e.sigla)} className="font-semibold text-accent underline-offset-2 hover:underline">{e.sigla}</Link>: {e.nome}
                        </th>
                        <td className="px-2 pr-3 text-center tabular-nums sm:pr-4">{x.registros}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-muted">Só entram os eventos da página <Link to="/eventos" className="underline">Eventos</Link>, usados por 5 ou mais programas. O programa pode publicar em outros. Eventos não têm estrato na área. A CAPES não padroniza os nomes, então as contagens são aproximadas.</p>
          </section>
        )}
      </div>

      <section>
        <h2 className="mb-3 text-xl font-bold">Alunos, de 2021 a 2024</h2>
        <div className="space-y-4">
          {p.cursos.map((c) => (
            <div key={c.nome} className={`${caixa} p-4`}>
              <h3 className="font-semibold">{c.nome} <span className="text-sm font-normal text-muted">desde {c.inicio}{c.desativacao && ', em desativação'}</span></h3>
              <div className="-mx-3 mt-3 grid grid-cols-2 gap-y-4 lg:grid-cols-4">
                {([['Novos', c.novos], ['Matriculados', c.matriculados], ['Titulados', c.titulados], ['Meses até o título', c.meses]] as const).map(([titulo, valores], k) => (
                  <div key={titulo} className={`border-line px-3 ${['', 'border-l', 'border-t pt-4 lg:border-l lg:border-t-0 lg:pt-0', 'border-l border-t pt-4 lg:border-t-0 lg:pt-0'][k]}`}>
                    <ColunasPorAno titulo={titulo} compacto anos={Object.fromEntries(valores.map((n, i) => [2021 + i, n]))} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">
          <strong>Matriculados:</strong> os que seguiam no curso ao fim do ano. <strong>Meses até o título:</strong> metade dos titulados levou esse tempo ou menos. <strong>n/d:</strong> o curso ainda não existia ou, nos meses, houve menos de cinco titulados. Cada gráfico tem a própria escala: compare os números, não a altura entre gráficos.
        </p>
      </section>

      <p className="text-sm text-muted">
        <strong>Fontes:</strong> docentes e linhas de pesquisa, de 2024, e alunos, de 2021 a 2024, dos <a href="https://dadosabertos.capes.gov.br" className="underline">dados abertos da CAPES</a>. Contato e seleção obtidos em páginas da instituição em dezembro de 2026, que podem ter mudado. A situação atual está na <a href="https://sucupira.capes.gov.br/programas" className="underline">Plataforma Sucupira</a>.
      </p>
      <InformarErro assunto={`${p.sigla}, ${p.nome} (${p.codigo})`} />
    </article>
  );
}

function Dados({ titulo, linhas }: { titulo: string; linhas: [string, ReactNode][] }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">{titulo}</h2>
      <dl className={`${caixa} divide-y divide-line`}>
        {linhas.map(([t, v]) => (
          <div key={t} className="flex flex-wrap justify-between gap-x-4 px-4 py-2.5">
            <dt className="text-muted">{t}</dt>
            <dd className="min-w-0 font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
