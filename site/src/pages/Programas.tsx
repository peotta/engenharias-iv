import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { InformarErro } from '../components/InformarErro';
import { Nota } from '../components/Nota';
import { mudanca, programas, semAcento, type Programa } from '../lib/dados';
import { useAlturaTopo } from '../lib/useAlturaTopo';

const RESULTADO = 'https://www.gov.br/capes/pt-br/acesso-a-informacao/acoes-e-programas/avaliacao/avaliacao-quadrienal/resultado-da-avaliacao-quadrienal-2021-2024';
const ESCALA = 'https://www.gov.br/capes/pt-br/acesso-a-informacao/perguntas-frequentes/avaliacao-da-pos-graduacao';
const campo = 'mt-0.5 h-10 w-full rounded-lg border border-line bg-surface px-2.5 text-base font-normal';
const pt = (a: string, b: string) => a.localeCompare(b, 'pt-BR');
const ordens: Record<string, [string, (a: Programa, b: Programa) => number]> = {
  nota: ['Maior nota', (a, b) => b.nota - a.nota || pt(a.sigla, b.sigla) || pt(a.nome, b.nome)],
  sigla: ['Instituição', (a, b) => pt(a.sigla, b.sigla) || pt(a.nome, b.nome)],
  uf: ['UF', (a, b) => pt(a.uf, b.uf) || b.nota - a.nota || pt(a.sigla, b.sigla)],
};
const unicos = (v: string[]) => [...new Set(v)].sort(pt);
const notas = [7, 6, 5, 4, 3, 2, 1].map((n) => ({ n, total: programas.filter((p) => p.nota === n).length })).filter((x) => x.total);

export function Programas() {
  const topo = useAlturaTopo();
  const [busca, setBusca] = useState('');
  const [nota, setNota] = useState(0);
  const [uf, setUf] = useState('');
  const [nivel, setNivel] = useState('');
  const [ordem, setOrdem] = useState('nota');
  useEffect(() => {
    document.title = 'Programas | Engenharias IV';
  }, []);
  const filtrado = Boolean(busca.trim() || nota || uf || nivel);
  function limpar() {
    setBusca('');
    setNota(0);
    setUf('');
    setNivel('');
  }
  const lista = programas
    .filter((p) => (!nota || p.nota === nota) && (!uf || p.uf === uf) && (!nivel || p.nivel === nivel))
    .filter((p) => {
      const alvo = semAcento(`${p.nome} ${p.sigla} ${p.ies} ${p.codigo} ${p.cidade} ${p.areas.map((a) => `${a.nome} ${a.linhas.join(' ')}`).join(' ')}`);
      return semAcento(busca.trim()).split(/\s+/).every((t) => alvo.includes(t));
    })
    .sort(ordens[ordem][1]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Programas</h1>
        <p className="mt-1 max-w-3xl">
          Notas dos {programas.length} programas de pós-graduação Engenharias IV na Avaliação Quadrienal 2025, que analisou o período de 2021 a 2024. Fonte: <a href={RESULTADO} className="text-accent underline">resultado publicado pela CAPES</a> em maio de 2026, já com os pedidos de reconsideração. Clique no programa para ver linhas de pesquisa, seleção, coordenação e site.
        </p>
      </div>

      <section aria-labelledby="entenda" className="overflow-hidden rounded-lg border border-line bg-surface">
        <h2 id="entenda" className="bg-brand px-4 py-2.5 font-semibold text-white">Como ler as notas</h2>
        <div className="grid text-[0.9375rem] md:grid-cols-2">
          <div className="space-y-2 bg-[color-mix(in_srgb,var(--m1)_6%,transparent)] px-4 py-3">
            <p><strong>Nota:</strong> vai de 1 a 7. As notas 6 e 7 são dos programas de excelência. Para continuar no sistema, a mínima é 3 no mestrado e 4 no doutorado, segundo as <a href={ESCALA} className="text-accent underline">perguntas frequentes da CAPES</a>.</p>
            <p><strong>Nota anterior:</strong> a que constava nos dados abertos da CAPES de 2021 a 2024. A letra A indica programa aprovado, ainda sem nota de avaliação.</p>
            <p>As notas podem mudar por recurso depois da publicação da planilha. Em caso de diferença, vale a consulta à <a href="https://sucupira.capes.gov.br" className="text-accent underline">Plataforma Sucupira</a>.</p>
          </div>
          <div className="space-y-2 border-t border-line bg-[color-mix(in_srgb,var(--m2)_7%,transparent)] px-4 py-3 md:border-l md:border-t-0">
            <p><strong>Por que {programas.length} programas aqui e 97 nas outras páginas?</strong> Revistas e Eventos contam os 97 programas que constavam na área nos dados abertos de 2021 a 2024. Esta página traz só os {programas.length} com nota em Engenharias IV no resultado de 2025. Dos outros nove, a Engenharia Biomédica da UTFPR, profissional, foi avaliada na área Interdisciplinar, e oito não aparecem na planilha, que não informa o motivo.</p>
            <InformarErro assunto="lista de programas" />
          </div>
        </div>
      </section>

      <div role="group" aria-label="Filtrar por nota" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={!nota} onClick={() => setNota(0)} className={`min-h-11 rounded-lg border bg-surface px-3 text-sm font-semibold hover:bg-surface2 ${nota ? 'border-line' : 'border-accent ring-1 ring-accent'}`}>
          Todas as notas
        </button>
        {notas.map(({ n, total }) => (
          <button key={n} type="button" aria-pressed={nota === n} onClick={() => setNota(nota === n ? 0 : n)} className={`flex min-h-11 items-center gap-2 rounded-lg border bg-surface px-3 hover:bg-surface2 ${nota === n ? 'border-accent ring-1 ring-accent' : 'border-line'}`}>
            <span className="sr-only">Nota</span>
            <Nota n={n} />
            <span className="text-sm">{total} programas</span>
          </button>
        ))}
      </div>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm md:grid-cols-[2fr_5.5rem_1.5fr_1fr]">
        <label className="col-span-2 block font-semibold md:col-span-1">
          Buscar programa
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome, cidade ou linha de pesquisa" className={`${campo} placeholder:text-muted`} />
        </label>
        <label className="block font-semibold">
          UF
          <select value={uf} onChange={(e) => setUf(e.target.value)} className={campo}>
            <option value="">Todas</option>
            {unicos(programas.map((p) => p.uf)).map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label className="block font-semibold">
          Nível
          <select value={nivel} onChange={(e) => setNivel(e.target.value)} className={campo}>
            <option value="">Todos</option>
            {unicos(programas.map((p) => p.nivel)).map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label className="col-span-2 block font-semibold md:col-span-1">
          Ordenar por
          <select value={ordem} onChange={(e) => setOrdem(e.target.value)} className={campo}>
            {Object.entries(ordens).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}
          </select>
        </label>
      </form>

      <div className="flex min-h-9 flex-wrap items-center gap-3">
        <p role="status">{filtrado ? `${lista.length} de ${programas.length} programas` : `${programas.length} programas`}</p>
        {filtrado && (
          <button type="button" onClick={limpar} className="min-h-9 rounded-lg border border-line bg-surface px-3 text-sm font-semibold hover:bg-surface2">
            Limpar filtros e ver todos
          </button>
        )}
      </div>

      {lista.length ? (
        <div className="overflow-clip rounded-lg border border-line bg-surface">
          <table className="w-full border-collapse text-left">
            <thead style={{ top: topo }} className="sticky z-10 bg-surface2 text-sm shadow-[0_1px_0_var(--line)]">
              <tr>
                <th scope="col" className="px-3 py-2 sm:px-4">Programa</th>
                <th scope="col" className="hidden px-3 py-2 text-center md:table-cell">UF</th>
                <th scope="col" className="hidden px-3 py-2 md:table-cell">Nível</th>
                <th scope="col" className="hidden px-3 py-2 text-center sm:table-cell">Nota anterior</th>
                <th scope="col" className="px-3 py-2 text-center sm:pr-4">Nota</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.codigo} className="border-t border-line even:bg-surface2/50 hover:bg-surface2">
                  <th scope="row" className="px-3 py-2.5 font-normal sm:px-4">
                    <Link to={`/programa/${p.codigo}`} className="font-semibold text-accent underline-offset-2 hover:underline">{p.sigla}: {p.nome}</Link>
                    <span className="block text-sm text-muted">{p.ies}{p.associativo && ' (coordenadora de programa em forma associativa)'}</span>
                    <span className="block text-sm text-muted md:hidden">{p.uf} · {p.nivel}</span>
                  </th>
                  <td className="hidden px-3 text-center md:table-cell">{p.uf}</td>
                  <td className="hidden px-3 md:table-cell">{p.nivel}</td>
                  <td className="hidden px-3 text-center tabular-nums sm:table-cell">
                    {p.anterior}
                    <span className="block text-sm text-muted">{mudanca(p)}</span>
                  </td>
                  <td className="px-3 text-center sm:pr-4"><Nota n={p.nota} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-lg border border-line bg-surface p-6">Nenhum programa com esses filtros. A página traz só os programas avaliados em Engenharias IV.</p>
      )}
    </div>
  );
}
