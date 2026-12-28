import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Dados, PorAno } from '../components/Dados';
import { InformarErro } from '../components/InformarErro';
import { LinkEvento } from '../components/LinkEvento';
import { Quadro } from '../components/Quadro';
import brutos from '../generated/eventos-detalhes.json';
import { DOC_AREA, type DetalheEvento } from '../lib/dados';
import { eventos } from '../lib/eventos';
import { programas } from '../lib/programas';
import { NaoEncontrada } from './NaoEncontrada';

const detalhes = brutos as unknown as Record<string, DetalheEvento>;

export function Evento() {
  const { sigla } = useParams();
  const item = eventos.find((x) => x.sigla === sigla);
  useEffect(() => {
    if (item) document.title = `${item.sigla}: ${item.nome} | Engenharias IV`;
  }, [item]);
  if (!item) return <NaoEncontrada />;
  const e = { ...item, ...detalhes[item.sigla] };
  const { programas: outros, registros: deOutros } = e.semPagina;

  return (
    <article className="space-y-6">
      <Link to="/eventos" className="inline-block font-semibold text-accent underline-offset-2 hover:underline">
        Todos os eventos
      </Link>
      <Quadro
        titulo={e.sigla}
        apresentacao={<p>{e.nome}</p>}
        esquerda={
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted">Organização</dt>
              <dd className="font-semibold">{e.organizacao}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Abrangência</dt>
              <dd className="font-semibold">{e.abrangencia}</dd>
            </div>
          </dl>
        }
        direita={
          <>
            <LinkEvento e={e} />
            {e.site && <span className="block break-words text-sm text-muted">{new URL(e.site).hostname}</span>}
          </>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl font-bold">Programas que publicam aqui</h2>
          <div className="overflow-clip rounded-lg border border-line bg-surface">
            <table className="w-full border-collapse text-left">
              <thead className="bg-brand text-white text-sm">
                <tr>
                  <th scope="col" className="px-3 py-2 sm:px-4">Programa</th>
                  <th scope="col" className="px-2 py-2 pr-3 text-center sm:pr-4">Registros</th>
                </tr>
              </thead>
              <tbody>
                {e.publicam.map((x) => {
                  const p = programas.find((y) => y.codigo === x.codigo)!;
                  return (
                    <tr key={x.codigo} className="border-t border-line">
                      <th scope="row" className="px-3 py-2 font-normal sm:px-4">
                        <Link to={`/programa/${p.codigo}`} className="font-semibold text-accent underline-offset-2 hover:underline">{p.sigla}: {p.nome}{p.nivel.includes('profissional') && ' (profissional)'}</Link>
                      </th>
                      <td className="px-2 pr-3 text-center tabular-nums sm:pr-4">{x.registros}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-muted">
            Trabalhos declarados à CAPES de 2021 a 2024.
            {outros > 0 && ` ${outros === 1 ? 'Outro programa' : `Outros ${outros} programas`} da base, sem página no site, ${outros === 1 ? 'soma' : 'somam'} ${deOutros} ${deOutros === 1 ? 'registro' : 'registros'}.`} O número não mede a qualidade do programa.
          </p>
        </section>

        <section>
          <Dados
            titulo="Uso na área, 2021 a 2024"
            linhas={[
              ['Registros de trabalhos', e.registros.toLocaleString('pt-BR')],
              ['Trabalhos completos', e.completos.toLocaleString('pt-BR'), 'Os demais são resumos ou resumos expandidos.'],
              ['Programas que publicaram', `${e.programas} de 97, base de 2021 a 2024`],
            ]}
          />
          <PorAno anos={e.anos} />
          <p className="mt-2 text-sm text-muted">
            Fonte: dados abertos da CAPES. Um trabalho com autores de dois programas gera dois registros. A CAPES não padroniza os nomes dos eventos, então as contagens são aproximadas.
          </p>
          <p className="mt-2 text-sm text-muted">
            Eventos não têm estrato: o <a href={DOC_AREA} className="underline">Documento de Área</a> não traz regra de classificação (seção 7.2, pág. 48).
          </p>
        </section>
      </div>
      <InformarErro assunto={`${e.sigla}, ${e.nome}`} />
    </article>
  );
}
