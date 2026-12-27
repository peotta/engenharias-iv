import { useEffect, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Nota } from '../components/Nota';
import { mudanca, programas } from '../lib/dados';
import { NaoEncontrada } from './Ficha';

const caixa = 'rounded-lg border border-line bg-surface';
const Externo = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} className="break-words font-semibold text-accent underline">{children}</a>
);

export function Programa() {
  const { codigo } = useParams();
  const p = programas.find((x) => x.codigo === codigo);
  useEffect(() => {
    if (p) document.title = `${p.sigla}: ${p.nome} | Engenharias IV`;
  }, [p]);
  if (!p) return <NaoEncontrada />;

  const vazio = <span className="text-muted">Não confirmado</span>;
  const contato: [string, ReactNode][] = [
    ['Site', p.site ? <Externo href={p.site}>{new URL(p.site).hostname.replace(/^www\./, '')}</Externo> : vazio],
    ['Coordenação', p.coordenacao ? <>{p.coordenacao}{p.coordenacaoUrl && <> <a href={p.coordenacaoUrl} className="whitespace-nowrap text-sm font-normal text-accent underline">ver fonte</a></>}</> : vazio],
    ['E-mail', p.email ? <Externo href={`mailto:${p.email}`}>{p.email}</Externo> : vazio],
  ];
  const sobre: [string, ReactNode][] = [
    ['Cidade', `${p.cidade}, ${p.uf}`],
    ['Instituição', p.rede === 'Particular' ? 'Particular' : `Pública ${p.rede.toLowerCase()}`],
    ['Início do programa', p.inicio],
    ['Docentes permanentes', p.docentes],
    ['Com bolsa de produtividade do CNPq', p.produtividade],
    ['Nota anterior', p.anterior === 'A' ? 'Sem nota de avaliação' : `${p.anterior} (${mudanca(p).toLowerCase()})`],
    ['Código na CAPES', p.codigo],
  ];

  return (
    <article className="space-y-6">
      <Link to="/programas" className="inline-block font-semibold text-accent underline-offset-2 hover:underline">
        Todos os programas
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold">{p.sigla}: {p.nome}</h1>
          <p className="mt-1">{p.ies}{p.associativo && ', coordenadora de programa em forma associativa'}</p>
          <p className="text-muted">{p.nivel}</p>
        </div>
        <div className="text-center">
          <p className="mb-1 text-sm text-muted">Nota CAPES</p>
          <Nota n={p.nota} grande />
        </div>
      </header>

      {p.aviso && <p className="rounded-lg border border-warn bg-surface p-4"><strong className="text-warn">Atenção:</strong> {p.aviso}</p>}

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-xl font-bold">Como entrar</h2>
            <div className={`${caixa} space-y-2 p-4`}>
              <p>{p.selecao || 'Não encontramos um resumo da forma de ingresso. Consulte o edital ou a secretaria.'}</p>
              {(p.selecaoUrl || p.site) && <p><Externo href={p.selecaoUrl || p.site}>{p.selecaoUrl ? 'Página de seleção e editais' : 'Site do programa'}</Externo></p>}
              <p className="text-sm text-muted">Resumo da página de seleção e de editais recentes. Prazos, vagas e bolsas mudam a cada edital. Vale o que estiver no edital vigente.</p>
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold">Linhas de pesquisa</h2>
            <div className={`${caixa} divide-y divide-line`}>
              {p.areas.map((a) => (
                <div key={a.nome} className="p-4">
                  <h3 className="font-semibold">{a.nome || 'Sem área de concentração informada'}</h3>
                  <ul className="mt-1 list-disc pl-5">
                    {a.linhas.map((l) => <li key={l}>{l}</li>)}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted">Linhas com projeto informado à CAPES em 2024, agrupadas por área de concentração. O programa pode ter outras.</p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold">Alunos em 2024</h2>
            <div className={`${caixa} overflow-x-auto`}>
              <table className="w-full border-collapse text-center tabular-nums">
                <thead className="bg-surface2 text-sm">
                  <tr>
                    <th scope="col" className="px-3 py-2 text-left">Curso</th>
                    <th scope="col" className="px-2 py-2">Novos</th>
                    <th scope="col" className="px-2 py-2">Matriculados</th>
                    <th scope="col" className="px-2 py-2">Titulados</th>
                    <th scope="col" className="px-2 py-2">Meses até o título</th>
                  </tr>
                </thead>
                <tbody>
                  {p.cursos.map((c) => (
                    <tr key={c.nome} className="border-t border-line">
                      <th scope="row" className="px-3 py-2 text-left font-semibold">
                        {c.nome}
                        <span className="block text-sm font-normal text-muted">desde {c.inicio}{c.desativacao && ', em desativação'}</span>
                      </th>
                      <td>{c.novos}</td>
                      <td>{c.matriculados}</td>
                      <td>{c.titulados}</td>
                      <td>{c.meses || <abbr title="Menos de cinco titulados no ano" className="no-underline">n/d</abbr>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-muted">Meses até o título: metade dos titulados levou esse tempo ou menos. Aparece n/d quando houve menos de cinco titulados. Matriculados são os que seguiam no curso ao fim do ano.</p>
          </section>
        </div>

        <div className="space-y-6">
          <Dados titulo="Contato" linhas={contato} />
          <Dados titulo="Sobre o programa" linhas={sobre} />
          <p className="text-sm text-muted">
            <strong>Fontes:</strong> números de 2024 e linhas de pesquisa dos <a href="https://dadosabertos.capes.gov.br" className="underline">dados abertos da CAPES</a>. Contato e seleção obtidos em páginas da instituição em dezembro de 2026, que podem ter mudado. A situação atual está na <a href="https://sucupira.capes.gov.br/programas" className="underline">Plataforma Sucupira</a>.
          </p>
        </div>
      </div>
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
