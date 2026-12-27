import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Estrato } from '../components/Estrato';
import { combina, comPercentis, cortes, DOC_AREA, niveis, pct, quartil, revistas, subareas, textoAderencia, type Revista } from '../lib/dados';

const ordens: Record<string, [string, (a: Revista, b: Revista) => number]> = {
  uso: ['Mais usadas na área', (a, b) => b.registros - a.registros],
  estrato: ['Melhor estrato E', (a, b) => (a.estratoE ?? 'E9').localeCompare(b.estratoE ?? 'E9') || b.registros - a.registros],
  nome: ['Nome', (a, b) => a.nome.localeCompare(b.nome, 'pt-BR')],
};
const PAGINA = 50;
const BASES = [['scopus', 'Scopus'], ['jcr', 'JCR'], ['fator', 'Fator de impacto']] as const;
const num = (v?: number | null) => v?.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const campo = 'min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base';

export function Busca() {
  const [q, setQ] = useSearchParams();
  const [limite, setLimite] = useState(PAGINA);
  const busca = q.get('q') ?? '';
  const sub = q.get('subarea') ?? '';
  const estratos = (q.get('estrato') ?? '').split(',').filter(Boolean);
  const soSociedade = q.get('sociedade') === '1';
  const ordem = ordens[q.get('ordem') ?? ''] ? (q.get('ordem') as string) : 'uso';
  useEffect(() => {
    document.title = 'Engenharias IV: periódicos no ciclo 2025-2028';
  }, []);

  function mudar(chave: string, valor: string) {
    setLimite(PAGINA);
    setQ(
      (ant) => {
        const n = new URLSearchParams(ant);
        if (valor) n.set(chave, valor);
        else n.delete(chave);
        return n;
      },
      { replace: true },
    );
  }

  const lista = revistas
    .filter((r) => (!busca.trim() || combina(r, busca.trim())) && (!sub || r.subarea === sub) && (!estratos.length || estratos.includes(r.estratoE ?? '')) && (!soSociedade || r.sociedade))
    .sort(ordens[ordem][1]);
  const filtrado = Boolean(busca || sub || estratos.length || soSociedade);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Revistas</h1>
        <p className="mt-1 max-w-3xl">
          Consulte o estrato estimado de {revistas.length} revistas em que os programas de Engenharias IV publicaram entre 2021 e 2024. Abra uma revista para ver como a estimativa foi calculada.
        </p>
        <p className="mt-2 max-w-3xl">
          <strong>Fontes:</strong> <a href="https://dadosabertos.capes.gov.br" className="text-accent underline">dados abertos da CAPES</a> (produção de 2021 a 2024) e <a href={DOC_AREA} className="text-accent underline">Documento de Área das Engenharias IV</a> (ciclo 2025-2028).{comPercentis && ' O fator de impacto e o percentil JCR vêm do Journal Citation Reports; o percentil Scopus, do CiteScore.'} O cálculo e a origem de cada número estão em <Link to="/criterios" className="text-accent underline">Critérios</Link>.
        </p>
        {!comPercentis && (
          <p className="mt-2 max-w-3xl">
            Os percentis do Scopus e do JCR são licenciados e não aparecem aqui. Abra a revista e digite o percentil para ver o estrato. As de sociedades científicas da área já mostram estimativa, porque têm ajuste próprio.
          </p>
        )}
      </div>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="space-y-4 rounded-lg border border-line bg-surface p-4">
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
            Só de sociedades da área
          </label>
        </div>
      </form>

      <div className="flex min-h-9 flex-wrap items-center gap-3">
        <p role="status">
          {lista.length} {lista.length === 1 ? 'revista' : 'revistas'}
        </p>
        {filtrado && (
          <button type="button" onClick={() => { setLimite(PAGINA); setQ(ordem === 'uso' ? {} : { ordem }, { replace: true }); }} className="min-h-9 rounded-lg border border-line bg-surface px-3 font-semibold hover:bg-surface2">
            Limpar filtros
          </button>
        )}
      </div>

      <section aria-labelledby="legenda">
        <h2 id="legenda" className="font-semibold">Cores dos estratos</h2>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {niveis.map((n) => (
            <li key={n} className="flex items-center gap-2">
              <Estrato valor={`A${n}`} />
              {n === 8 ? `menos de ${num(cortes[6])}` : `${num(cortes[n - 1])} ou mais`}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">Percentil mínimo de cada estrato A. O estrato E usa a mesma cor na mesma posição.{comPercentis && ' O quartil Q usa a cor do primeiro dos dois estratos que ele reúne: Q1 a do A1, Q2 a do A3, Q3 a do A5 e Q4 a do A7.'}</p>
      </section>

      {lista.length ? (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <table className="w-full border-collapse text-left">
            <thead className="bg-surface2 text-sm">
              <tr>
                <th scope="col" className="px-3 py-2 sm:px-4">Revista</th>
                <th scope="col" className="hidden px-3 py-2 lg:table-cell">Aderência</th>
                <th scope="col" className="hidden px-3 py-2 text-center md:table-cell">Programas</th>
                <th scope="col" className="hidden px-3 py-2 text-center md:table-cell">Uso pela área</th>
                {comPercentis && BASES.map(([k, t]) => <th key={k} scope="col" className="hidden px-3 py-2 text-center md:table-cell">{t}</th>)}
                {comPercentis && <th scope="col" className="px-2 py-2 text-center">Q</th>}
                {comPercentis && <th scope="col" className="px-2 py-2 text-center">A</th>}
                <th scope="col" className="px-2 py-2 pr-3 text-center sm:pr-4">E</th>
              </tr>
            </thead>
            <tbody>
              {lista.slice(0, limite).map((r) => (
                <tr key={r.id} className="border-t border-line even:bg-surface2/50 hover:bg-surface2">
                  <th scope="row" className="px-3 py-2.5 font-normal sm:px-4">
                    <Link to={`/revista/${r.id}`} className="font-semibold text-accent underline-offset-2 hover:underline">
                      {r.nome}
                    </Link>
                    <span className="block text-sm text-muted">
                      {[r.subarea, r.sociedade].filter(Boolean).join(' · ')}
                    </span>
                  </th>
                  <td className="hidden px-3 lg:table-cell">{textoAderencia(r.aderente)}</td>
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
      {lista.length > limite && (
        <button type="button" onClick={() => setLimite(limite + PAGINA)} className="min-h-11 rounded-lg border border-line bg-surface px-4 font-semibold hover:bg-surface2">
          Mostrar mais ({lista.length - limite} restantes)
        </button>
      )}
      <p className="max-w-3xl text-sm text-muted">
        {comPercentis && <><strong>Scopus e JCR:</strong> percentil em cada base. Vale o maior. <strong>Q:</strong> quartil equivalente a esse percentil. <strong>A:</strong> posição pelo percentil. </>}<strong>E:</strong> estimativa depois dos ajustes da área. <strong>Programas:</strong> quantos dos 97 programas da área declararam artigos na revista entre 2021 e 2024.{' '}
        <strong>Uso pela área:</strong> parcela dos registros brasileiros na revista que veio desses programas.
      </p>
    </div>
  );
}
