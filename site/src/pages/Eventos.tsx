import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { InformarErro } from '../components/InformarErro';
import { Paginas } from '../components/Paginas';
import { Quadro } from '../components/Quadro';
import { LinkEvento } from '../components/LinkEvento';
import { DOC_AREA, semAcento, type Evento } from '../lib/dados';
import { eventos, paginaEvento } from '../lib/eventos';
import { useAlturaTopo } from '../lib/useAlturaTopo';

const campo = 'mt-1 min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base font-normal';
const ordens: Record<string, [string, (a: Evento, b: Evento) => number]> = {
  registros: ['Mais trabalhos', (a, b) => b.registros - a.registros],
  programas: ['Mais programas', (a, b) => b.programas - a.programas || b.registros - a.registros],
  nome: ['Nome', (a, b) => a.nome.localeCompare(b.nome, 'pt-BR')],
};

const ABRANGENCIAS = ['Nacional', 'Internacional'];
const LOTE = 20;

export function Eventos() {
  const topo = useAlturaTopo();
  const [q, setQ] = useSearchParams();
  const busca = q.get('q') ?? '';
  const abrangencia = ABRANGENCIAS.find((a) => a === q.get('abrangencia')) ?? '';
  const ordem = Object.keys(ordens).find((o) => o === q.get('ordem')) ?? 'registros';
  const tabela = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.title = 'Eventos | Engenharias IV';
  }, []);
  const filtrado = Boolean(busca.trim() || abrangencia);
  // Fica no endereço para enviar uma busca pronta e para o Voltar do navegador devolver a lista como estava.
  function mudar(chave: string, valor: string) {
    setQ(
      (ant) => {
        const n = new URLSearchParams(ant);
        if (valor) n.set(chave, valor);
        else n.delete(chave);
        if (chave !== 'pagina') n.delete('pagina');
        return n;
      },
      { replace: true },
    );
  }
  const lista = eventos
    .filter((e) => !abrangencia || e.abrangencia === abrangencia)
    .filter((e) => {
      const alvo = semAcento(`${e.sigla} ${e.nome} ${e.organizacao}`);
      return semAcento(busca.trim()).split(/\s+/).every((p) => alvo.includes(p));
    })
    .sort(ordens[ordem][1]);
  const pagina = Math.min(Math.max(1, Math.trunc(Number(q.get('pagina'))) || 1), Math.max(1, Math.ceil(lista.length / LOTE)));

  return (
    <div className="space-y-5">
      <Quadro
        titulo="Eventos"
        apresentacao={`${eventos.length} eventos científicos em que 5 ou mais programas de Engenharias IV publicaram entre 2021 e 2024. Clique na sigla para ver quem publica.`}
        esquerda={
          <>
            <h2 className="font-semibold">Eventos não têm estrato na área</h2>
            <p>
              O <a href={DOC_AREA} className="text-accent underline">Documento de Área</a> valoriza os organizados por sociedades científicas (seção 7.2, pág. 48), mas não traz regra de classificação.
            </p>
          </>
        }
        direita={<InformarErro assunto="lista de eventos" />}
      />

      <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-4 rounded-lg border border-line bg-surface p-4 md:grid-cols-[2fr_1fr_1fr]">
        <label className="block font-semibold">
          Buscar evento
          <input type="search" value={busca} onChange={(e) => mudar('q', e.target.value)} placeholder="Nome, sigla ou organização" className={`${campo} placeholder:text-muted`} />
        </label>
        <label className="block font-semibold">
          Abrangência
          <select value={abrangencia} onChange={(e) => mudar('abrangencia', e.target.value)} className={campo}>
            <option value="">Todas</option>
            {ABRANGENCIAS.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <label className="block font-semibold">
          Ordenar por
          <select value={ordem} onChange={(e) => mudar('ordem', e.target.value === 'registros' ? '' : e.target.value)} className={campo}>
            {Object.entries(ordens).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}
          </select>
        </label>
      </form>

      <div className="flex min-h-9 flex-wrap items-center gap-3">
        <p role="status">{filtrado ? `${lista.length} de ${eventos.length} eventos` : `${eventos.length} eventos`}</p>
        {filtrado && (
          <button type="button" onClick={() => setQ(ordem === 'registros' ? {} : { ordem }, { replace: true })} className="min-h-9 rounded-lg border border-line bg-surface px-3 text-sm font-semibold hover:bg-surface2">
            Limpar filtros e ver todos
          </button>
        )}
      </div>

      {lista.length ? (
        <div ref={tabela} className="overflow-clip rounded-lg border border-line bg-surface">
          <table className="w-full border-collapse text-left">
            <thead style={{ top: topo }} className="sticky z-10 bg-brand text-white text-sm">
              <tr>
                <th scope="col" className="px-3 py-2 sm:px-4">Evento</th>
                <th scope="col" className="hidden px-3 py-2 lg:table-cell">Abrangência</th>
                <th scope="col" className="hidden px-3 py-2 text-center md:table-cell">Programas</th>
                <th scope="col" className="px-3 py-2 text-center">Trabalhos</th>
                <th scope="col" className="hidden px-3 py-2 md:table-cell sm:pr-4">Link</th>
              </tr>
            </thead>
            <tbody>
              {lista.slice((pagina - 1) * LOTE, pagina * LOTE).map((e) => (
                <tr key={e.sigla} className="border-t border-line even:bg-surface2/50 hover:bg-surface2">
                  <th scope="row" className="px-3 py-2.5 font-normal sm:px-4">
                    <Link to={paginaEvento(e.sigla)} className="font-semibold text-accent underline-offset-2 hover:underline">{e.sigla}</Link>
                    <span className="block">{e.nome}</span>
                    <span className="block text-sm text-muted">Organização: {e.organizacao.replace(/^A c/, 'a c')}</span>
                    <span className="mt-1 block md:hidden"><LinkEvento e={e} /></span>
                  </th>
                  <td className="hidden px-3 lg:table-cell">{e.abrangencia}</td>
                  <td className="hidden px-3 text-center tabular-nums md:table-cell">{e.programas}</td>
                  <td className="px-3 text-center tabular-nums">{e.registros.toLocaleString('pt-BR')}</td>
                  <td className="hidden px-3 md:table-cell sm:pr-4"><LinkEvento e={e} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-lg border border-line bg-surface p-6">Nenhum evento com essa busca. A página traz só os eventos usados por 5 ou mais programas.</p>
      )}
      <Paginas pagina={pagina} total={lista.length} porPagina={LOTE} mudar={(n) => mudar('pagina', n > 1 ? String(n) : '')} tabela={tabela} fixo={topo} />
      <p className="text-sm text-muted">
        <strong>Programas:</strong> quantos dos 97 programas da área, na base de 2021 a 2024, declararam trabalhos no evento. <strong>Trabalhos:</strong> registros declarados à CAPES; um trabalho com autores de dois programas conta duas vezes. A CAPES não padroniza os nomes dos eventos, então as contagens são aproximadas. Eventos institucionais e de iniciação científica não entram.
      </p>
    </div>
  );
}
