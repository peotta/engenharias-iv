import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BolsasCnpq } from '../components/BolsasCnpq';
import { CorrigirProfessor } from '../components/CorrigirProfessor';
import { LinkLattes } from '../components/LinkLattes';
import { MetodoProfessores } from '../components/MetodoProfessores';
import { Origem } from '../components/Origem';
import { Paginas } from '../components/Paginas';
import { Quadro } from '../components/Quadro';
import { semAcento } from '../lib/dados';
import { professores, temasDe } from '../lib/professores';
import { programas } from '../lib/programas';
import { useAlturaTopo } from '../lib/useAlturaTopo';

const campo = 'mt-0.5 h-10 w-full rounded-lg border border-line bg-surface px-2.5 text-base font-normal';
const pt = (a: string, b: string) => a.localeCompare(b, 'pt-BR');
const POR_PAGINA = 20;
const comLattes = professores.filter((x) => x.lattes).length;

const programa = new Map(programas.map((p) => [p.codigo, p]));
const rotulo = (codigo: string) => {
  const p = programa.get(codigo)!;
  return `${p.sigla}: ${p.nome}${p.nivel.includes('profissional') ? ' (profissional)' : ''}`;
};
const ufs = [...new Set(programas.map((p) => p.uf))].sort(pt);
const opcoes = programas.map((p) => ({ codigo: p.codigo, uf: p.uf, texto: rotulo(p.codigo) })).sort((a, b) => pt(a.texto, b.texto));
const total = professores.length.toLocaleString('pt-BR');
const daCapes = professores.filter((x) => x.programas.some((v) => !v.origem));
const incluidos = professores.length - daCapes.length;
const atualizado = professores.flatMap((x) => x.programas.map((v) => v.consulta ?? '')).sort().at(-1)!.split('-').reverse().join('/');
const vinculos = daCapes.flatMap((x) => x.programas).filter((v) => !v.origem);
const semLinha = vinculos.filter((v) => !v.linhas.length).length;
// Texto de busca de cada vínculo, já sem acento, para não refazer a cada tecla.
const alvos = new Map(professores.map((x) => [x.n, x.programas.map((v) => semAcento(`${x.nome} ${rotulo(v.codigo)} ${programa.get(v.codigo)!.ies} ${v.linhas.join(' ')}`))]));

export function Professores() {
  const topo = useAlturaTopo();
  const tabela = useRef<HTMLDivElement>(null);
  const [q, setQ] = useSearchParams();
  const busca = q.get('q') ?? '';
  const uf = q.get('uf') ?? '';
  const codigo = q.get('programa') ?? '';
  const tema = q.get('tema') ?? '';
  const soBolsa = q.get('bolsa') === '1';
  useEffect(() => {
    document.title = 'Docentes | Engenharias IV';
  }, []);
  function mudar(mudancas: Record<string, string>) {
    setQ(
      (ant) => {
        const n = new URLSearchParams(ant);
        if (!('pagina' in mudancas)) n.delete('pagina');
        for (const [chave, valor] of Object.entries(mudancas)) {
          if (valor) n.set(chave, valor);
          else n.delete(chave);
        }
        return n;
      },
      { replace: true },
    );
  }

  const termos = semAcento(busca.trim()).split(/\s+/);
  // Busca, UF, programa e tema têm de valer para o mesmo vínculo.
  const semTemaEscolhido = professores
    .filter((x) => !soBolsa || x.bolsa)
    .map((x) => ({ x, vinculos: x.programas.filter((v, i) => (!codigo || v.codigo === codigo) && (!uf || programa.get(v.codigo)!.uf === uf) && termos.every((t) => alvos.get(x.n)![i].includes(t))) }))
    .filter((y) => y.vinculos.length);
  const lista = semTemaEscolhido.filter((y) => !tema || y.vinculos.some((v) => temasDe(v.linhas).includes(tema))).map((y) => y.x);
  // A lista de temas segue os outros filtros, com quantos professores há em cada um. O escolhido nunca some, e Outros fica no fim.
  const porTema = new Map<string, number>(tema ? [[tema, 0]] : []);
  for (const y of semTemaEscolhido) for (const t of temasDe(y.vinculos.flatMap((v) => v.linhas))) porTema.set(t, (porTema.get(t) ?? 0) + 1);
  const temas = [...porTema].sort(([a], [b]) => Number(a === 'Outros') - Number(b === 'Outros') || pt(a, b));
  const filtrado = Boolean(busca.trim() || uf || codigo || tema || soBolsa);
  const pagina = Math.min(Math.max(1, Math.trunc(Number(q.get('pagina'))) || 1), Math.max(1, Math.ceil(lista.length / POR_PAGINA)));

  return (
    <div className="space-y-5">
      <Quadro
        titulo="Docentes"
        apresentacao={
          <p>
            {daCapes.length.toLocaleString('pt-BR')} docentes permanentes dos {programas.length} programas de Engenharias IV, com suas linhas de pesquisa. Busque por um tema para saber quem pesquisa e em qual programa. Os dados são de 2024.{incluidos > 0 && <> Mais {incluidos === 1 ? 'um docente foi incluído' : `${incluidos} docentes foram incluídos`} pela página do programa, uma informação mais atualizada que a base de 2024. <strong>Lista atualizada em {atualizado}.</strong></>}
          </p>
        }
        esquerda={
          <>
            <h2 className="font-semibold">Como ler</h2>
            <p><strong>Linhas de pesquisa:</strong> as dos projetos de que o docente participa no programa, informados à CAPES em 2024. A pessoa pode pesquisar outros temas. Em {semLinha} dos {vinculos.length.toLocaleString('pt-BR')} vínculos, nenhuma linha foi informada.</p>
            <p><strong>Tema de pesquisa:</strong> cada programa dá o nome que quer às suas linhas. O filtro junta as parecidas em temas. É um agrupamento deste site, não da CAPES, e uma linha pode estar em mais de um tema. A tabela mantém os nomes originais.</p>
            <p><strong>Bolsa CNPq:</strong> nível da bolsa de produtividade vigente em 31/12/2026, lido no currículo Lattes ou na lista de bolsas do CNPq. O traço indica que não foi encontrada bolsa. O significado de cada sigla está logo abaixo deste quadro.</p>
            <p><strong>Lattes:</strong> {comLattes.toLocaleString('pt-BR')} dos {total} docentes têm link. Parte veio da página do programa ou da instituição, e parte, de bases públicas, como teses e currículos de coautores. O link só entra depois de conferido o nome no currículo. Nos que vieram de bases públicas, a universidade também foi conferida no currículo.</p>
            {incluidos > 0 && <p><strong>Por que o número pode ser diferente do da CAPES:</strong> quem entrou no programa depois de 2024 não está na base da CAPES. Quando aparece na página do programa, é incluído à parte, com a fonte indicada, e não entra na contagem oficial. As páginas foram consultadas em {atualizado}.</p>}
          </>
        }
        direita={
          <>
            <h2 className="font-semibold">Este docente ainda está no programa?</h2>
            <p>A lista de docentes permanentes é um retrato de 2024, ano dos dados da CAPES. Desde então, a equipe pode ter mudado: <strong>quem saiu do programa ainda aparece aqui</strong>.</p>
            <p>Para saber quem está hoje, consulte a página do programa, que é a informação mais atualizada. Se ela for diferente desta lista, vale o que está nela. Confira antes de procurar um orientador.</p>
            <h2 className="font-semibold">O que esta lista não é</h2>
            <p>Não é um cadastro oficial nem mede a qualidade do docente.</p>
            <CorrigirProfessor />
          </>
        }
        rodape={
          <p>
            <strong>Fonte:</strong> <a href="https://dadosabertos.capes.gov.br" className="text-accent underline">dados abertos da CAPES</a>, conjuntos de docentes, projetos e membros de projetos de 2024. A base traz os nomes sem acento, e a maioria aparece assim. Links do Lattes obtidos nas páginas das instituições e em bases públicas, e todos conferidos na plataforma, em 29 e 31/12/2026.
          </p>
        }
      />

      <BolsasCnpq />
      <MetodoProfessores />

      <form role="search" onSubmit={(e) => e.preventDefault()} className="grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm md:grid-cols-[2fr_5.5rem_2fr]">
        <label className="col-span-2 block font-semibold md:col-span-1">
          Buscar docente ou tema
          <input type="search" value={busca} onChange={(e) => mudar({ q: e.target.value })} placeholder="Nome ou linha de pesquisa" className={`${campo} placeholder:text-muted`} />
        </label>
        <label className="block font-semibold">
          UF
          {/* Trocar a UF desfaz o programa escolhido, que pode ser de outra. */}
          <select value={uf} onChange={(e) => mudar({ uf: e.target.value, programa: '' })} className={campo}>
            <option value="">Todas</option>
            {ufs.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label className="block min-w-0 font-semibold">
          Programa
          <select value={codigo} onChange={(e) => mudar({ programa: e.target.value })} className={campo}>
            <option value="">Todos</option>
            {opcoes.filter((p) => !uf || p.uf === uf).map((p) => <option key={p.codigo} value={p.codigo}>{p.texto}</option>)}
          </select>
        </label>
        <label className="col-span-2 block min-w-0 font-semibold">
          Tema de pesquisa
          <select value={tema} onChange={(e) => mudar({ tema: e.target.value })} className={campo}>
            <option value="">Todos os temas</option>
            {temas.map(([t, n]) => <option key={t} value={t}>{t} ({n} {n === 1 ? 'docente' : 'docentes'})</option>)}
          </select>
        </label>
        <label className="col-span-2 inline-flex min-h-10 cursor-pointer items-center gap-2 self-end md:col-span-1">
          <input type="checkbox" className="accent-accent" checked={soBolsa} onChange={() => mudar({ bolsa: soBolsa ? '' : '1' })} />
          Só com bolsa de produtividade do CNPq
        </label>
      </form>

      <div className="flex min-h-9 flex-wrap items-center gap-3">
        <p role="status">{filtrado ? `${lista.length.toLocaleString('pt-BR')} de ${total} docentes` : `${total} docentes`}</p>
        {filtrado && (
          <button type="button" onClick={() => setQ({}, { replace: true })} className="min-h-9 rounded-lg border border-line bg-surface px-3 text-sm font-semibold hover:bg-surface2">
            Limpar filtros e ver todos
          </button>
        )}
      </div>

      {lista.length ? (
        <div ref={tabela} className="overflow-clip rounded-lg border border-line bg-surface">
          <table className="w-full border-collapse text-left">
            <thead style={{ top: topo }} className="sticky z-10 bg-brand text-white text-sm">
              <tr>
                <th scope="col" className="hidden px-4 py-2 md:table-cell">Docente</th>
                <th scope="col" className="px-3 py-2">
                  <span className="md:hidden">Docente, programa e linhas</span>
                  <span className="hidden grid-cols-[2fr_3fr] gap-x-6 md:grid"><span>Programa</span><span>Linhas de pesquisa</span></span>
                </th>
                <th scope="col" className="px-3 py-2 text-center">Bolsa CNPq</th>
              </tr>
            </thead>
            <tbody>
              {lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA).map((x) => (
                <tr key={x.n} className="border-t border-line align-top even:bg-surface2/50 hover:bg-surface2">
                  <th scope="row" className="hidden w-1/4 px-4 py-2.5 font-semibold md:table-cell">{x.nome}<span className="block"><LinkLattes x={x} /></span></th>
                  <td className="space-y-2 px-3 py-2.5">
                    <p className="font-semibold md:hidden">{x.nome} <LinkLattes x={x} /></p>
                    {x.programas.map((v) => (
                      <div key={v.codigo} className="gap-x-6 md:grid md:grid-cols-[2fr_3fr]">
                        <div>
                          <Link to={`/programa/${v.codigo}`} className="font-semibold text-accent underline-offset-2 hover:underline">{rotulo(v.codigo)}</Link>
                          <Origem origem={v.origem} categoria={v.categoria} />
                        </div>
                        <p className="max-md:text-sm">{v.linhas.join('; ') || <span className="text-muted">Linha não informada</span>}</p>
                      </div>
                    ))}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-center">{x.bolsa || <><span aria-hidden="true" className="text-muted">-</span><span className="sr-only">bolsa não encontrada</span></>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-lg border border-line bg-surface p-6">Nenhum docente com esses filtros. Tente uma palavra mais geral do tema. A página traz os docentes permanentes em 2024 e quem foi incluído pela página do programa.</p>
      )}
      <Paginas pagina={pagina} total={lista.length} porPagina={POR_PAGINA} mudar={(n) => mudar({ pagina: n > 1 ? String(n) : '' })} tabela={tabela} fixo={topo} />
    </div>
  );
}
