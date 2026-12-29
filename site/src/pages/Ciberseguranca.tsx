import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Estrato } from '../components/Estrato';
import { InformarErro } from '../components/InformarErro';
import { Nota } from '../components/Nota';
import { Quadro } from '../components/Quadro';
import { LinkEvento } from '../components/LinkEvento';
import brutos from '../generated/ciber.json';
import { DOC_AREA, type Ciber } from '../lib/dados';
import { eventos, paginaEvento } from '../lib/eventos';
import { programas } from '../lib/programas';
import { revistas } from '../lib/revistas';

const ciber = brutos as unknown as Ciber;

const caixa = 'overflow-hidden rounded-lg border border-line bg-surface';
const linkItem = 'font-semibold text-accent underline-offset-2 hover:underline';
const vezes = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

const lista = ciber.revistas.map((id) => revistas.find((r) => r.id === id)!).sort((a, b) => b.registros - a.registros);
const usados = ciber.eventos.map((s) => eventos.find((e) => e.sigla === s)!).sort((a, b) => b.registros - a.registros);
const cursos = ciber.programas.map((c) => ({ ...c, p: programas.find((p) => p.codigo === c.codigo)! })).sort((a, b) => b.p.nota - a.p.nota || a.p.sigla.localeCompare(b.p.sigla, 'pt-BR'));

export function Ciberseguranca() {
  useEffect(() => {
    document.title = 'Cibersegurança | Engenharias IV';
  }, []);
  return (
    <div className="space-y-8">
      <Quadro
        titulo="Cibersegurança"
        apresentacao={<p>Onde estudar e onde publicar sobre segurança da informação, criptografia e privacidade em Engenharias IV. É uma seleção deste site, pelo nome e pelo escopo, e não esgota o tema. O tema ganhou página própria por ser a área de pesquisa do <a href="https://peotta.github.io/" className="underline">Prof. Dr. Laerte Peotta de Melo</a>, responsável pelo site.</p>}
        esquerda={
          <>
            <h2 className="font-semibold">Eventos não têm estrato na área</h2>
            <p>
              O <a href={DOC_AREA} className="text-accent underline">Documento de Área</a> valoriza os organizados por sociedades científicas (seção 7.2, pág. 48), mas não traz regra de classificação.
            </p>
          </>
        }
        direita={<InformarErro assunto="página de cibersegurança" />}
      />

      <Secao id="programas" titulo="Programas com linha de pesquisa no tema" nota="Linhas e áreas de concentração com projeto informado à CAPES em 2024. A nota é do programa inteiro, não da linha.">
        <Programas itens={cursos.filter((c) => c.linha)} />
      </Secao>

      <Secao id="projetos" titulo="Outros programas com projeto no tema" nota="Exemplo de projeto informado à CAPES em 2024, com título resumido. Esses programas não têm linha com o nome do tema.">
        <Programas itens={cursos.filter((c) => !c.linha)} />
      </Secao>

      <Secao id="revistas" titulo="Revistas dedicadas" nota="O E é o estrato estimado por este site. Artigos de segurança também saem em revistas gerais de redes, computação e telecomunicações.">
        <ul className={`${caixa} divide-y divide-line`}>
          {lista.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-4 px-4 py-2.5">
              <div>
                <Link to={`/revista/${r.id}`} className={linkItem}>{r.nome}</Link>
                <span className="block text-sm text-muted">{vezes(r.registros, 'registro', 'registros')} de {vezes(r.programas, 'programa', 'programas')}, 2021 a 2024</span>
              </div>
              <Estrato valor={r.estratoE} />
            </li>
          ))}
        </ul>
        <h3 className="mt-4 font-semibold">Usadas pela área, mas fora da lista de aderentes</h3>
        <p className="mt-1 text-sm text-muted">A ficha traz o percentil e o uso pela área, sem estimativa E.</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {ciber.outras.map((r) => (
            <li key={r.issn}>
              <Link to={`/revista/${r.issn}`} className="text-accent underline">{r.nome}</Link>: {vezes(r.registros, 'registro', 'registros')} de {vezes(r.programas, 'programa', 'programas')}
            </li>
          ))}
        </ul>
      </Secao>

      <Secao id="eventos" titulo="Eventos em que a área publica" nota="Trabalhos declarados à CAPES de 2021 a 2024. O ENCOM também cobre comunicações e redes, então nem todos os trabalhos são de segurança.">
        <ul className={`${caixa} divide-y divide-line`}>
          {usados.map((e) => (
            <li key={e.sigla} className="flex flex-wrap items-center justify-between gap-x-4 px-4 py-2.5">
              <div>
                <Link to={paginaEvento(e.sigla)} className={linkItem}>{e.sigla}</Link>
                <span className="block">{e.nome}</span>
                <span className="block text-sm text-muted">{e.registros} trabalhos de {e.programas} programas</span>
              </div>
              <LinkEvento e={e} />
            </li>
          ))}
        </ul>
      </Secao>

      <Secao id="internacionais" titulo="Eventos internacionais de referência" nota="Indicação deste site, sem ordem de importância. A seleção não vem da CAPES nem mede o uso pela área.">
        <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {ciber.internacionais.map((e) => (
            <li key={e.sigla}>
              <a href={e.site} className="font-semibold text-accent underline">{e.sigla}</a>
              <span className="block text-sm">{e.nome}</span>
            </li>
          ))}
        </ul>
      </Secao>
    </div>
  );
}

function Programas({ itens }: { itens: typeof cursos }) {
  return (
    <ul className={`${caixa} divide-y divide-line`}>
      {itens.map(({ codigo, texto, p }) => (
        <li key={codigo} className="flex items-center justify-between gap-4 px-4 py-2.5">
          <div>
            <Link to={`/programa/${codigo}`} className={linkItem}>{p.sigla}: {p.nome}</Link>
            <span className="block">{texto}</span>
            <span className="block text-sm text-muted">{p.cidade}, {p.uf} · {p.nivel}</span>
          </div>
          <div className="text-center"><span className="sr-only">Nota CAPES</span><Nota n={p.nota} /></div>
        </li>
      ))}
    </ul>
  );
}

function Secao({ id, titulo, nota, children }: { id: string; titulo: string; nota: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-xl font-bold">{titulo}</h2>
      <p className="mb-3 mt-1 text-sm text-muted">{nota}</p>
      {children}
    </section>
  );
}
