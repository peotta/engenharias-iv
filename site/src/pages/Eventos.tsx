import { useEffect, useState } from 'react';
import { InformarErro } from '../components/InformarErro';
import { Quadro } from '../components/Quadro';
import { DOC_AREA, eventos, semAcento, type Evento } from '../lib/dados';
import { useAlturaTopo } from '../lib/useAlturaTopo';

const LINK: Record<string, string> = { evento: 'Site do evento', sociedade: 'Site da organização', anais: 'Anais' };
const campo = 'mt-1 min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base font-normal';
const ordens: Record<string, [string, (a: Evento, b: Evento) => number]> = {
  registros: ['Mais trabalhos', (a, b) => b.registros - a.registros],
  programas: ['Mais programas', (a, b) => b.programas - a.programas || b.registros - a.registros],
  nome: ['Nome', (a, b) => a.nome.localeCompare(b.nome, 'pt-BR')],
};

export function LinkEvento({ e }: { e: Evento }) {
  if (!e.site) return <span className="text-muted">Sem link</span>;
  return (
    <a href={e.site} className="font-semibold text-accent underline">
      {LINK[e.tipoLink] ?? `Site da ${e.tipoLink}`}
      <span className="sr-only"> ({e.sigla})</span>
    </a>
  );
}

const LOTE = 50;

export function Eventos() {
  const topo = useAlturaTopo();
  const [busca, setBusca] = useState('');
  const [ordem, setOrdem] = useState('registros');
  const [abrangencia, setAbrangencia] = useState('');
  const [visiveis, setVisiveis] = useState(LOTE);
  useEffect(() => {
    document.title = 'Eventos | Engenharias IV';
  }, []);
  useEffect(() => setVisiveis(LOTE), [busca, ordem, abrangencia]);
  const lista = eventos
    .filter((e) => !abrangencia || e.abrangencia === abrangencia)
    .filter((e) => {
      const alvo = semAcento(`${e.sigla} ${e.nome} ${e.organizacao}`);
      return semAcento(busca.trim()).split(/\s+/).every((p) => alvo.includes(p));
    })
    .sort(ordens[ordem][1]);

  return (
    <div className="space-y-5">
      <Quadro
        titulo="Eventos"
        apresentacao={`${eventos.length} eventos científicos em que 5 ou mais programas de Engenharias IV publicaram entre 2021 e 2024.`}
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
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome, sigla ou organização" className={`${campo} placeholder:text-muted`} />
        </label>
        <label className="block font-semibold">
          Abrangência
          <select value={abrangencia} onChange={(e) => setAbrangencia(e.target.value)} className={campo}>
            <option value="">Todas</option>
            <option>Nacional</option>
            <option>Internacional</option>
          </select>
        </label>
        <label className="block font-semibold">
          Ordenar por
          <select value={ordem} onChange={(e) => setOrdem(e.target.value)} className={campo}>
            {Object.entries(ordens).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}
          </select>
        </label>
      </form>

      <p role="status">{lista.length} {lista.length === 1 ? 'evento' : 'eventos'}</p>

      {lista.length ? (
        <div className="overflow-clip rounded-lg border border-line bg-surface">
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
              {lista.slice(0, visiveis).map((e) => (
                <tr key={e.sigla} className="border-t border-line even:bg-surface2/50 hover:bg-surface2">
                  <th scope="row" className="px-3 py-2.5 font-normal sm:px-4">
                    <span className="font-semibold">{e.sigla}</span>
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
      {lista.length > visiveis && (
        <button type="button" onClick={() => setVisiveis(visiveis + LOTE)} className="min-h-11 rounded-lg border border-line bg-surface px-4 font-semibold hover:bg-surface2">
          Mostrar mais ({lista.length - visiveis} restantes)
        </button>
      )}
      <p className="max-w-3xl text-sm text-muted">
        <strong>Programas:</strong> quantos dos 97 programas da área, na base de 2021 a 2024, declararam trabalhos no evento. <strong>Trabalhos:</strong> registros declarados à CAPES; um trabalho com autores de dois programas conta duas vezes. A CAPES não padroniza os nomes dos eventos, então as contagens são aproximadas. Eventos institucionais e de iniciação científica não entram.
      </p>
    </div>
  );
}
