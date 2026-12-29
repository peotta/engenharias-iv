import type { ReactNode } from 'react';
import { LISTA_ADERENTES, type PorEstrato } from '../lib/dados';
import { CORES, Estrato } from './Estrato';

const ANOS = ['2021', '2022', '2023', '2024'];
const CINZA = '#56657a';
/** Tom de cada ano: do mais claro, em 2021, à cor cheia do estrato, em 2024. */
const tom = (cor: string, i: number) => `color-mix(in srgb, ${cor} ${[40, 60, 80, 100][i]}%, white)`;
const soma = (v: number[]) => v.reduce((a, b) => a + b, 0);
const Amostra = ({ i }: { i: number }) => <span aria-hidden="true" className="inline-block size-2.5 rounded-sm" style={{ backgroundColor: tom(CINZA, i) }} />;

/** Barras horizontais com os registros de artigos do programa em cada estrato E, divididas por ano. Os sem estimativa ficam em barras cinza, para a soma fechar. */
export function ArtigosPorEstrato({ dados, total }: { dados: PorEstrato; total: number }) {
  const linhas: { chave: string; nome: ReactNode; anos: number[]; cor: string }[] = dados.estratos.map((anos, i) => ({ chave: `E${i + 1}`, nome: <Estrato valor={`E${i + 1}`} />, anos, cor: CORES[i] }));
  const semDado = soma(dados.semDado) > 0;
  if (semDado) linhas.push({ chave: 'semDado', nome: 'Sem dado', anos: dados.semDado, cor: CINZA });
  linhas.push({ chave: 'fora', nome: 'Fora da lista', anos: dados.foraDaLista, cor: CINZA });
  const maior = Math.max(...linhas.map((l) => soma(l.anos)));
  const parte = (n: number) => (n > 0 && n / total < 0.01 ? '<1%' : `${Math.round((100 * n) / total)}%`);
  const grade = 'grid grid-cols-[5.5rem_1fr] items-center gap-x-3 sm:grid-cols-[5.5rem_1fr_14rem]';
  return (
    <section>
      <h2 className="text-xl font-bold">Artigos por estrato estimado</h2>
      <p className="mb-3 mt-1 text-sm text-muted">Em que estrato E estão as revistas dos {total.toLocaleString('pt-BR')} registros de artigos de 2021 a 2024. Cada barra é dividida por ano, do tom mais claro (2021) ao mais escuro (2024).</p>
      <div className="rounded-lg border border-line bg-surface p-4">
        <div className={`${grade} mb-1.5 hidden text-sm text-muted sm:grid`} aria-hidden="true">
          <span className="col-start-3 grid grid-cols-4 text-center">
            {ANOS.map((a, i) => <span key={a} className="inline-flex items-center justify-center gap-1"><Amostra i={i} />{a}</span>)}
          </span>
        </div>
        <dl className="space-y-1.5">
          {linhas.map((l) => {
            const n = soma(l.anos);
            return (
              <div key={l.chave} className={`${grade} min-h-7`}>
                <dt className="text-sm">{l.nome}</dt>
                <dd className="flex min-w-0 items-center gap-2">
                  {/* O número vem logo depois da barra. A maior barra deixa 5,5rem livres para ele. */}
                  {n > 0 && (
                    <span aria-hidden="true" className="flex h-5 min-w-0.5 shrink-0 gap-px overflow-hidden rounded-r" style={{ width: `calc((100% - 5.5rem) * ${n / maior})` }}>
                      {l.anos.map((v, i) => v > 0 && <span key={ANOS[i]} title={`${ANOS[i]}: ${v}`} className="min-w-0" style={{ flex: `${v} 1 0`, backgroundColor: tom(l.cor, i) }} />)}
                    </span>
                  )}
                  <span className="whitespace-nowrap text-sm tabular-nums"><strong>{n.toLocaleString('pt-BR')}</strong> <span className="text-muted">({parte(n)})</span></span>
                </dd>
                <dd className={`col-span-2 mt-1 grid-cols-4 text-sm tabular-nums sm:col-span-1 sm:mt-0 sm:grid sm:text-center ${n ? 'grid' : 'hidden'}`}>
                  {l.anos.map((v, i) => (
                    <span key={ANOS[i]} className={v ? '' : 'text-muted'}>
                      <span className="text-xs text-muted sm:sr-only">{ANOS[i]}: </span>{v}
                    </span>
                  ))}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
      <p className="mt-2 text-sm text-muted">
        Estimativa deste site, não oficial. Usa o percentil atual da revista, não o do ano do artigo, e não mede a qualidade do programa. <strong>Fora da lista:</strong> revistas que não constam na <a href={LISTA_ADERENTES} className="underline">lista de periódicos aderentes de 2021-2024</a>, publicada pelo PPEE/UnB. A lista não é exaustiva, e a comissão da área pode aceitar o artigo. Por isso, não significa artigo sem valor.
        {semDado && <> <strong>Sem dado:</strong> revistas da lista sem percentil nem ajuste para estimar.</>}
      </p>
    </section>
  );
}
