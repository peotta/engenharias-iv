import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ColunasPorAno } from '../components/ColunasPorAno';
import { Dados } from '../components/Dados';
import { InformarErro } from '../components/InformarErro';
import { LinkEvento } from '../components/LinkEvento';
import { ProgramasQuePublicam } from '../components/ProgramasQuePublicam';
import { Quadro } from '../components/Quadro';
import brutos from '../generated/eventos-detalhes.json';
import { DOC_AREA, type DetalheEvento } from '../lib/dados';
import { eventos } from '../lib/eventos';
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
        <ProgramasQuePublicam dados={e} oque="Trabalhos declarados" />

        <section>
          <Dados
            titulo="Uso na área, 2021 a 2024"
            linhas={[
              ['Registros de trabalhos', e.registros.toLocaleString('pt-BR')],
              ['Trabalhos completos', e.completos.toLocaleString('pt-BR'), 'Os demais são resumos ou resumos expandidos.'],
              ['Programas que publicaram', `${e.programas} de 97, base de 2021 a 2024`],
            ]}
          />
          <ColunasPorAno anos={e.anos} />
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
