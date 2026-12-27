import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Simulador } from '../components/Simulador';
import { Estrato } from '../components/Estrato';
import { InformarErro } from '../components/InformarErro';
import { Quadro } from '../components/Quadro';
import { comFicha, comPercentis, DOC_AREA, foraDaLista, LISTA_ADERENTES, LISTA_SCOPUS, LISTA_SCOPUS_MOTIVO, pct, programas, textoAderencia } from '../lib/dados';

export function NaoEncontrada() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <Link to="/revistas" className="font-semibold text-accent underline">
        Ver todas as revistas
      </Link>
    </div>
  );
}

const cartao = 'rounded-lg border border-line bg-surface p-4';

export function Ficha() {
  const { id } = useParams();
  const r = comFicha.find((x) => x.id === id);
  useEffect(() => {
    if (r) document.title = `${r.nome} | Engenharias IV`;
  }, [r]);
  if (!r) return <NaoEncontrada />;

  const fora = foraDaLista.includes(r);
  // Avisos que já têm cartão próprio não se repetem em Atenção.
  const alertas = r.alertas.filter((a) => !(fora && a.startsWith('Não consta na lista')) && !(!r.passos.length && a.startsWith('Sem percentil')));
  const linhas: [string, string][] = [
    ['ISSN', r.issn.join(', ')],
    ...(fora ? [] : [['Subárea (classificação do site)', r.subarea || 'Não definida'] as [string, string]]),
    ['Aderência (2021-2024)', textoAderencia(r.aderente)],
    ...(fora ? [] : [['Ajuste por sociedade nacional', r.sociedade || 'Não se aplica'] as [string, string]]),
  ];
  const uso: [string, string, string?][] = [
    ['Registros de artigos', r.registros.toLocaleString('pt-BR')],
    ['Artigos distintos', r.distintos.toLocaleString('pt-BR')],
    ['Programas que publicaram', `${r.programas} de 97, base de 2021 a 2024`],
    ['Uso pela área', pct(r), `${r.registros.toLocaleString('pt-BR')} de ${r.brasil.toLocaleString('pt-BR')} ${r.brasil === 1 ? 'registro' : 'registros'} de programas brasileiros, de todas as áreas`],
  ];

  return (
    <article className="space-y-6">
      <Link to="/revistas" className="inline-block font-semibold text-accent underline-offset-2 hover:underline">
        Todas as revistas
      </Link>
      <Quadro
        titulo={r.nome}
        apresentacao={fora ? 'Fora da lista de periódicos aderentes' : [r.subarea, r.sociedade].filter(Boolean).join(' · ')}
        lado={
          <dl className="flex gap-4 sm:gap-5">
            {comPercentis && (
              <div>
                <dt className="mb-1 text-sm text-muted">Fator de impacto</dt>
                <dd>
                  {r.percentis?.fator == null ? (
                    <Estrato valor={null} grande />
                  ) : (
                    <span className="inline-flex h-12 min-w-14 items-center justify-center rounded bg-[#003366] px-2 font-mono text-xl font-bold text-white dark:ring-1 dark:ring-[#6fb0ff]">{r.percentis.fator.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</span>
                  )}
                </dd>
              </div>
            )}
            {([['Percentil', r.estratoA], ['Estimativa', r.estratoE]] as const).slice(comPercentis ? 0 : 1).map(([t, v]) => (
              <div key={t}>
                <dt className="mb-1 text-sm text-muted">{t}</dt>
                <dd><Estrato valor={v} grande /></dd>
              </div>
            ))}
          </dl>
        }
        esquerda={
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {linhas.map(([t, v]) => (
              <div key={t}>
                <dt className="text-sm text-muted">{t}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        }
        direita={
          <ul className="space-y-3">
            {r.site && (
              <li>
                <a href={r.site} className="font-semibold text-accent underline">Site da revista</a>
                <span className="block break-words text-sm text-muted">{new URL(r.site).hostname}</span>
              </li>
            )}
            <li>
              <a href={`https://portal.issn.org/resource/ISSN/${r.issn[0]}`} className="font-semibold text-accent underline">Registro no Portal ISSN</a>
              <span className="block text-sm text-muted">Título, editora e país</span>
            </li>
          </ul>
        }
      />

      <section aria-labelledby="conta">
        <h2 id="conta" className="mb-3 text-xl font-bold">Como chegamos aqui</h2>
        {/* Cartões em pares, da mesma altura. Se sobrar um, ele ocupa a linha toda. */}
        <div className="grid gap-4 md:grid-cols-2 md:[&>*:last-child:nth-child(odd)]:col-span-2">
          {r.passos.map((p, i) => (
            <div key={p.titulo} className={cartao}>
              <h3 className="font-semibold">{i + 1}. {p.titulo}</h3>
              <p className="mt-1">{p.detalhe}</p>
              <p className="mt-1 text-sm text-muted">{p.fonte}</p>
            </div>
          ))}
          {!r.passos.length && (
            <div className={cartao}>
              <h3 className="font-semibold">Sem percentil</h3>
              <p className="mt-1">{fora ? 'Não há percentil do Scopus para esta revista, segundo consulta de dezembro de 2026. Se ela tiver percentil no JCR, pode ser consultado no Portal de Periódicos da CAPES.' : comPercentis ? 'Esta revista não tem percentil no Scopus nem no JCR, segundo consulta de dezembro de 2026. Sem percentil e sem ajuste da área, não há como estimar o estrato. Revistas novas podem ganhar percentil nas próximas edições.' : 'O estrato desta revista depende do percentil no Scopus ou no JCR, que é licenciado e não aparece aqui.'}</p>
            </div>
          )}
          {fora && (
            <div className={cartao}>
              <h3 className="font-semibold">Por que não há estimativa E</h3>
              <p className="mt-1">
                Programas da área publicaram aqui, mas a revista não consta na <a href={LISTA_ADERENTES} className="text-accent underline">lista de periódicos aderentes de 2021-2024</a>, publicada pelo PPEE/UnB. A lista não é exaustiva. Como a área pode ou não considerar o artigo aderente, o site mostra só a posição pelo percentil. A decisão é da comissão da área.
              </p>
            </div>
          )}
          {!r.estratoA && !fora && <Simulador key={r.id} piso={r.piso} />}
          {(alertas.length > 0 || r.foraScopus) && (
            <div className="rounded-lg border border-warn bg-surface p-4">
              <h3 className="font-semibold text-warn">Atenção</h3>
              <ul className="mt-1 list-disc pl-5">
                {r.foraScopus && (
                  <li>
                    O Scopus deixou de indexar esta revista. Última cobertura: {r.foraScopus.ano}, segundo a <a href={LISTA_SCOPUS} className="text-accent underline">lista da Elsevier de novembro de 2026</a>. Motivo informado na <a href={LISTA_SCOPUS_MOTIVO} className="text-accent underline">lista de novembro de 2025</a>: {r.foraScopus.motivo}. O estrato estimado usa o percentil anterior. A área pode retirar da avaliação publicações com más práticas editoriais (Documento de Área, pág. 49), mas o site não faz esse julgamento.
                  </li>
                )}
                {alertas.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
          )}
        </div>
        <p className="mt-3 text-sm">
          Veja os <Link to="/criterios" className="text-accent underline">critérios</Link> ou o{' '}
          <a href={DOC_AREA} className="text-accent underline">Documento de Área</a>.
        </p>
      </section>

      <div className={`grid gap-6 ${r.maisPublicam.length ? 'md:grid-cols-2' : ''}`}>
          <section>
            <Dados titulo="Uso na área, 2021 a 2024" linhas={uso} />
            <table className="mt-3 w-full border-collapse rounded-lg border border-line bg-surface text-center tabular-nums">
              <caption className="mb-1 text-left text-sm text-muted">Registros por ano</caption>
              <thead className="bg-brand text-white text-sm">
                <tr>{Object.keys(r.anos).map((a) => <th key={a} scope="col" className="py-1.5">{a}</th>)}</tr>
              </thead>
              <tbody>
                <tr>{Object.entries(r.anos).map(([a, n]) => <td key={a} className="py-2">{n}</td>)}</tr>
              </tbody>
            </table>
            <p className="mt-2 text-sm text-muted">Fonte: dados abertos da CAPES. Um artigo com autores de dois programas gera dois registros.</p>
          </section>
          {r.maisPublicam.length > 0 && (
            <section>
              <h2 className="mb-3 text-xl font-bold">Programas que mais publicam aqui</h2>
              <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
                {r.maisPublicam.map((x) => {
                  const p = programas.find((y) => y.codigo === x.codigo)!;
                  return (
                    <li key={x.codigo} className="flex justify-between gap-4 px-4 py-2.5">
                      <Link to={`/programa/${p.codigo}`} className="font-semibold text-accent underline-offset-2 hover:underline">{p.sigla}: {p.nome}{p.nivel.includes('profissional') && ' (profissional)'}</Link>
                      <span className="tabular-nums">{x.registros}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-sm text-muted">Registros de 2021 a 2024, até cinco programas entre os 88 com página no site.</p>
            </section>
          )}
      </div>
      <InformarErro assunto={`${r.nome} (${r.issn[0]})`} />
    </article>
  );
}

function Dados({ titulo, linhas }: { titulo: string; linhas: [string, string, string?][] }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">{titulo}</h2>
      <dl className="divide-y divide-line rounded-lg border border-line bg-surface">
        {linhas.map(([t, v, nota]) => (
          <div key={t} className="flex flex-wrap justify-between gap-x-4 px-4 py-2.5">
            <dt className="text-muted">{t}</dt>
            <dd className="font-semibold">{v}</dd>
            {nota && <dd className="w-full text-sm text-muted">{nota}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}
