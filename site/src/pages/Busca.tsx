import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Estrato } from '../components/Estrato';
import { Paginas } from '../components/Paginas';
import { Quadro } from '../components/Quadro';
import { combina, comPercentis, cortes, DOC_AREA, foraDaLista, LISTA_ADERENTES, niveis, pct, quartil, revistas, subareas, type Revista } from '../lib/dados';

/** Do maior para o menor. Revista sem o dado vai para o fim, e o empate segue o uso pela área. */
const porBase = (k: 'scopus' | 'jcr' | 'fator') => (a: Revista, b: Revista) =>
  (b.percentis?.[k] ?? -1) - (a.percentis?.[k] ?? -1) || b.registros - a.registros;
const ordens: Record<string, [string, (a: Revista, b: Revista) => number]> = {
  uso: ['Mais usadas na área', (a, b) => b.registros - a.registros],
  estrato: ['Melhor estrato E', (a, b) => (a.estratoE ?? 'E9').localeCompare(b.estratoE ?? 'E9') || b.registros - a.registros],
  ...(comPercentis && {
    scopus: ['Maior percentil Scopus', porBase('scopus')],
    jcr: ['Maior percentil JCR', porBase('jcr')],
    fator: ['Maior fator de impacto', porBase('fator')],
  }),
  nome: ['Nome', (a, b) => a.nome.localeCompare(b.nome, 'pt-BR')],
};
const PAGINA = 20;
const COLUNAS: { titulo: string; itens: [string, string][]; nota?: string }[] = [
  {
    titulo: 'Colunas com dados das fontes',
    itens: [
      ...(comPercentis ? [['Scopus e JCR', 'Percentil em cada base. Vale o maior.'], ['Fator de impacto', 'Valor do JCR, só para consulta. Não entra no cálculo.']] as [string, string][] : []),
      ['Programas', 'Quantos dos 97 programas da área, na base de 2021 a 2024, declararam artigos na revista.'],
      ['Uso pela área', 'Parcela dos registros brasileiros na revista que veio desses programas.'],
    ],
  },
  {
    titulo: 'Colunas com estimativas deste site',
    itens: [
      ...(comPercentis ? [['Q', 'Quartil equivalente ao maior percentil.'], ['A', 'Posição pelo percentil, de A1 a A8.']] as [string, string][] : []),
      ['E', 'Estimativa depois dos ajustes da área, de E1 a E8.'],
    ],
    nota: 'Não são classificação oficial da CAPES.',
  },
];
const BASES = [['scopus', 'Scopus'], ['jcr', 'JCR'], ['fator', 'Fator de impacto']] as const;
const num = (v?: number | null) => v?.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const campo = 'min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base';

/** Mede o topo do site e a legenda, para a legenda e o cabeçalho da tabela pararem logo abaixo ao rolar. */
function useAlturasFixas() {
  const legenda = useRef<HTMLElement>(null);
  const [alturas, setAlturas] = useState({ topo: 0, tabela: 0 });
  useLayoutEffect(() => {
    const topo = document.querySelector('header');
    const leg = legenda.current;
    if (!topo || !leg) return;
    const medir = () => {
      const t = topo.offsetHeight;
      const l = getComputedStyle(leg).position === 'sticky' ? leg.offsetHeight : 0;
      setAlturas({ topo: t, tabela: t + l });
    };
    const obs = new ResizeObserver(medir);
    obs.observe(topo);
    obs.observe(leg);
    window.addEventListener('resize', medir);
    medir();
    return () => {
      obs.disconnect();
      window.removeEventListener('resize', medir);
    };
  }, []);
  return { legenda, alturas };
}

/** Explica as colunas da tabela. Com siglas, o termo aparece como etiqueta (Q, A, E). */
function Colunas({ titulo, itens, nota, siglas = false }: (typeof COLUNAS)[number] & { siglas?: boolean }) {
  return (
    <>
      <h2 className={`font-semibold ${siglas ? 'text-[var(--m2)]' : 'text-[var(--m1)]'}`}>{titulo}</h2>
      <dl className="space-y-2">
        {itens.map(([termo, texto]) => (
          <div key={termo} className={`grid gap-3 ${siglas ? 'grid-cols-[2rem_1fr]' : 'grid-cols-[7.5rem_1fr] sm:grid-cols-[8.5rem_1fr]'}`}>
            <dt className={`font-semibold ${siglas ? 'h-7 rounded bg-accent text-center font-mono leading-7 text-accent-ink' : ''}`}>{termo}</dt>
            <dd>{texto}</dd>
          </div>
        ))}
      </dl>
      {nota && <p className="text-sm text-muted">{nota}</p>}
    </>
  );
}

export function Busca() {
  const [q, setQ] = useSearchParams();
  const tabela = useRef<HTMLDivElement>(null);
  const busca = q.get('q') ?? '';
  const sub = q.get('subarea') ?? '';
  const estratos = (q.get('estrato') ?? '').split(',').filter(Boolean);
  const soSociedade = q.get('sociedade') === '1';
  const comFora = q.get('fora') === '1';
  const ordem = ordens[q.get('ordem') ?? ''] ? (q.get('ordem') as string) : 'uso';
  useEffect(() => {
    document.title = 'Engenharias IV: periódicos no ciclo 2025-2028';
  }, []);

  function mudar(chave: string, valor: string) {
    setQ(
      (ant) => {
        const n = new URLSearchParams(ant);
        if (valor) n.set(chave, valor);
        else n.delete(chave);
        // Busca, filtro ou ordem nova recomeça da primeira página.
        if (chave !== 'pagina') n.delete('pagina');
        return n;
      },
      { replace: true },
    );
  }

  const passa = (r: Revista) => (!busca.trim() || combina(r, busca.trim())) && (!sub || r.subarea === sub) && (!estratos.length || estratos.includes(r.estratoE ?? '')) && (!soSociedade || Boolean(r.sociedade));
  const lista = (comFora ? [...revistas, ...foraDaLista] : revistas).filter(passa).sort(ordens[ordem][1]);
  const pagina = Math.min(Math.max(1, Math.trunc(Number(q.get('pagina'))) || 1), Math.max(1, Math.ceil(lista.length / PAGINA)));
  const escondidas = comFora || !busca.trim() ? 0 : foraDaLista.filter(passa).length;
  const baseOrdem = BASES.find(([k]) => k === ordem);
  const filtrado = Boolean(busca || sub || estratos.length || soSociedade || comFora);

  const { legenda, alturas } = useAlturasFixas();

  return (
    <div className="space-y-5">
      <Quadro
        titulo="Revistas"
        apresentacao={<p>Consulte o estrato estimado de {revistas.length} revistas em que os programas de Engenharias IV publicaram entre 2021 e 2024. <strong>As revistas são aderentes à Engenharias IV</strong>, conforme a <a href={LISTA_ADERENTES} className="underline">lista de periódicos de 2021-2024</a>, publicada pelo PPEE/UnB. As que não constam nela têm aviso na tabela. Abra uma revista para ver o cálculo.</p>}
        esquerda={<Colunas {...COLUNAS[0]} />}
        direita={<Colunas {...COLUNAS[1]} siglas />}
        rodape={
          <p>
            <strong>Fontes:</strong> <a href="https://dadosabertos.capes.gov.br" className="text-accent underline">dados abertos da CAPES</a> (produção de 2021 a 2024) e <a href={DOC_AREA} className="text-accent underline">Documento de Área das Engenharias IV</a> (ciclo 2025-2028).{comPercentis && ' Percentil Scopus: CiteScore, da Elsevier. Percentil JCR e fator de impacto: Journal Citation Reports, da Clarivate. Consulta em dezembro de 2026.'} O cálculo está em <Link to="/criterios" className="text-accent underline">Critérios</Link>.
          </p>
        }
      />
      {!comPercentis && (
        <p className="max-w-3xl">
          Os percentis do Scopus e do JCR são licenciados e não aparecem aqui. Abra a revista e digite o percentil para ver o estrato. As de sociedades científicas da área já mostram estimativa, porque têm ajuste próprio.
        </p>
      )}

      <form role="search" onSubmit={(e) => e.preventDefault()} className="space-y-4 rounded-lg border border-line border-t-4 border-t-[var(--m1)] bg-surface p-4">
        <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
          <label className="block font-semibold">
            Buscar revista
            <input type="search" value={busca} onChange={(e) => mudar('q', e.target.value)} placeholder="Nome, ISSN ou sociedade" className={`${campo} mt-1 font-normal placeholder:text-muted`} />
          </label>
          <label className="block font-semibold">
            Subárea
            <select value={sub} onChange={(e) => mudar('subarea', e.target.value)} className={`${campo} mt-1 font-normal`}>
              <option value="">Todas</option>
              {subareas.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="block font-semibold">
            Ordenar por
            <select value={ordem} onChange={(e) => mudar('ordem', e.target.value === 'uso' ? '' : e.target.value)} className={`${campo} mt-1 font-normal`}>
              {Object.entries(ordens).filter(([k]) => comPercentis || k !== 'estrato').map(([k, [t]]) => (
                <option key={k} value={k}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {comPercentis && <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="float-left mr-2 font-semibold">Estrato E</legend>
            {niveis.map((n) => {
              const e = `E${n}`;
              const marcado = estratos.includes(e);
              return (
                <label key={e} className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded border px-2 font-mono text-sm ${marcado ? 'border-accent bg-surface2 font-bold' : 'border-line'}`}>
                  <input type="checkbox" className="accent-accent" checked={marcado} onChange={() => mudar('estrato', (marcado ? estratos.filter((x) => x !== e) : [...estratos, e].sort()).join(','))} />
                  {e}
                </label>
              );
            })}
          </fieldset>}
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2">
            <input type="checkbox" className="accent-accent" checked={soSociedade} onChange={() => mudar('sociedade', soSociedade ? '' : '1')} />
            Só de sociedades nacionais da área
          </label>
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2">
            <input type="checkbox" className="accent-accent" checked={comFora} onChange={() => mudar('fora', comFora ? '' : '1')} />
            Incluir {foraDaLista.length} fora da lista de aderentes, sem estimativa E
          </label>
        </div>
      </form>

      <div className="flex min-h-9 flex-wrap items-center gap-3">
        <p role="status">
          {lista.length} {lista.length === 1 ? 'revista' : 'revistas'}
        </p>
        {escondidas > 0 && (
          <button type="button" onClick={() => mudar('fora', '1')} className="min-h-9 rounded-lg border border-line bg-surface px-3 font-semibold hover:bg-surface2">
            Ver mais {escondidas} fora da lista de aderentes
          </button>
        )}
        {filtrado && (
          <button type="button" onClick={() => setQ(ordem === 'uso' ? {} : { ordem }, { replace: true })} className="min-h-9 rounded-lg border border-line bg-surface px-3 font-semibold hover:bg-surface2">
            Limpar filtros
          </button>
        )}
      </div>

      <section ref={legenda} aria-labelledby="legenda" style={{ top: alturas.topo }} className="z-10 bg-bg py-2 md:[@media(min-height:600px)]:sticky">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id="legenda" className="font-semibold">Cores dos estratos</h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {niveis.map((n) => (
            <li key={n} className="flex items-center gap-2">
              <Estrato valor={`A${n}`} />
              {n === 8 ? `menos de ${num(cortes[6])}` : `${num(cortes[n - 1])} ou mais`}
            </li>
          ))}
        </ul>
        </div>
        <p className="mt-2 text-sm text-muted">Percentil mínimo de cada estrato A. O estrato E usa a mesma cor na mesma posição.{comPercentis && ' O quartil Q usa a cor do primeiro dos dois estratos que ele reúne: Q1 a do A1, Q2 a do A3, Q3 a do A5 e Q4 a do A7.'}</p>
      </section>

      {lista.length ? (
        <div ref={tabela} className="overflow-clip rounded-lg border border-line bg-surface">
          <table className="w-full border-collapse text-left">
            <thead style={{ top: alturas.tabela }} className="sticky z-10 bg-brand text-white text-sm">
              <tr>
                <th scope="col" className="px-3 py-2 sm:px-4">Revista</th>
                <th scope="col" className="hidden px-3 py-2 text-center md:table-cell">Programas</th>
                <th scope="col" className="hidden px-3 py-2 text-center md:table-cell">Uso pela área</th>
                {comPercentis && BASES.map(([k, t]) => <th key={k} scope="col" className="hidden px-3 py-2 text-center md:table-cell">{t}</th>)}
                {comPercentis && <th scope="col" className="px-2 py-2 text-center">Q</th>}
                {comPercentis && <th scope="col" className="px-2 py-2 text-center">A</th>}
                <th scope="col" className="px-2 py-2 pr-3 text-center sm:pr-4">E</th>
              </tr>
            </thead>
            <tbody>
              {lista.slice((pagina - 1) * PAGINA, pagina * PAGINA).map((r) => (
                <tr key={r.id} className="border-t border-line even:bg-surface2/50 hover:bg-surface2">
                  <th scope="row" className="px-3 py-2.5 font-normal [overflow-wrap:anywhere] sm:px-4">
                    <Link to={`/revista/${r.id}`} className="font-semibold text-accent underline-offset-2 hover:underline">
                      {r.nome}
                    </Link>
                    <span className="block text-sm text-muted">
                      {[r.subarea, r.sociedade].filter(Boolean).join(' · ')}
                      {!r.aderente && <span className="block">Fora da lista de aderentes</span>}
                      {baseOrdem && <span className="block md:hidden">{baseOrdem[1]}: {num(r.percentis?.[baseOrdem[0]]) ?? 'sem dado'}</span>}
                      {r.foraScopus && <span className="block font-semibold text-warn">Fora do Scopus: última cobertura em {r.foraScopus.ano}</span>}
                    </span>
                  </th>
                  <td className="hidden px-3 text-center tabular-nums md:table-cell">{r.programas}</td>
                  <td className="hidden px-3 text-center tabular-nums md:table-cell">{pct(r)}</td>
                  {comPercentis && BASES.map(([k]) => (
                    <td key={k} className="hidden px-3 text-center tabular-nums md:table-cell">
                      {num(r.percentis?.[k]) ?? <><span aria-hidden="true" className="text-muted">-</span><span className="sr-only">sem dado</span></>}
                    </td>
                  ))}
                  {comPercentis && <td className="px-2 text-center"><Estrato valor={quartil(r.estratoA)} /></td>}
                  {comPercentis && <td className="px-2 text-center"><Estrato valor={r.estratoA} /></td>}
                  <td className="px-2 pr-3 text-center sm:pr-4"><Estrato valor={r.estratoE} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-lg border border-line bg-surface p-6">Nenhuma revista com esses filtros. O site cobre só revistas usadas pela área entre 2021 e 2024.</p>
      )}
      <Paginas pagina={pagina} total={lista.length} porPagina={PAGINA} mudar={(n) => mudar('pagina', n > 1 ? String(n) : '')} tabela={tabela} fixo={alturas.tabela} />
    </div>
  );
}
