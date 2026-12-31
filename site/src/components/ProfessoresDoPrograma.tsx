import { useState } from 'react';
import { Link } from 'react-router-dom';
import { professores } from '../lib/professores';
import { CorrigirProfessor } from './CorrigirProfessor';
import { LinkLattes } from './LinkLattes';
import { Origem } from './Origem';

const PRIMEIROS = 10;

/** Docentes permanentes do programa: os 10 primeiros em ordem alfabética e um botão para abrir o restante. */
export function ProfessoresDoPrograma({ codigo, site }: { codigo: string; site: string }) {
  const [tudo, setTudo] = useState(false);
  const itens = professores.flatMap((x) => x.programas.filter((v) => v.codigo === codigo).map((v) => ({ ...x, linhas: v.linhas, origem: v.origem, consulta: v.consulta, categoria: v.categoria })));
  const incluidos = itens.filter((x) => x.origem);
  const semCategoria = incluidos.filter((x) => !x.categoria).length;
  const consulta = incluidos.map((x) => x.consulta!).sort().at(-1)?.split('-').reverse().join('/');
  if (!itens.length) return null;
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">{incluidos.length ? 'Docentes' : 'Docentes permanentes'}</h2>
      {incluidos.length > 0 && (
        <p className="mb-3">
          <strong>{itens.length} docentes:</strong> {itens.length - incluidos.length} permanentes informados à CAPES em 2024 e {incluidos.length} {incluidos.length === 1 ? 'incluído' : 'incluídos'} pela página do programa, consultada em {consulta}. {semCategoria === 0 ? 'A categoria de cada um está abaixo do nome.' : semCategoria === incluidos.length ? 'A página não informa se são permanentes ou colaboradores.' : 'Quando a página informa a categoria, ela aparece abaixo do nome.'}
        </p>
      )}
      <p className="mb-3 rounded-lg border border-line bg-surface2 px-4 py-3">
        <strong>Este docente ainda está no programa?</strong> A lista de permanentes é um retrato de 2024, ano dos dados da CAPES. Quem saiu depois disso ainda aparece aqui. Para saber quem está hoje, consulte {site ? <a href={site} className="font-semibold text-accent underline">a página do programa</a> : 'a página do programa'}, que é a informação mais atualizada.
      </p>
      <div className="overflow-clip rounded-lg border border-line bg-surface">
        <table id="professores" className="w-full border-collapse text-left">
          <thead className="bg-brand text-white text-sm">
            <tr>
              <th scope="col" className="px-3 py-2 sm:px-4">Docente</th>
              <th scope="col" className="hidden px-3 py-2 sm:table-cell">Linhas de pesquisa</th>
              <th scope="col" className="px-2 py-2 pr-3 text-center sm:pr-4">Bolsa CNPq</th>
            </tr>
          </thead>
          <tbody>
            {(tudo ? itens : itens.slice(0, PRIMEIROS)).map((x) => (
              <tr key={x.n} className="border-t border-line even:bg-surface2/50">
                <th scope="row" className="px-3 py-2 font-semibold sm:w-1/3 sm:px-4">
                  {x.nome} <LinkLattes x={x} />
                  <Origem origem={x.origem} categoria={x.categoria} />
                  <span className="block text-sm font-normal text-muted sm:hidden">{x.linhas.join('; ') || 'Linha não informada'}</span>
                </th>
                <td className="hidden px-3 py-2 sm:table-cell">{x.linhas.join('; ') || <span className="text-muted">Não informada</span>}</td>
                <td className="px-2 pr-3 text-center sm:pr-4">{x.bolsa || <><span aria-hidden="true" className="text-muted">-</span><span className="sr-only">sem bolsa informada</span></>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {itens.length > PRIMEIROS && (
          <button type="button" aria-expanded={tudo} aria-controls="professores" onClick={() => setTudo(!tudo)} className="min-h-11 w-full border-t border-line bg-surface2 px-4 font-semibold text-accent hover:underline">
            {tudo ? `Mostrar só os ${PRIMEIROS} primeiros` : `Mostrar todos os ${itens.length} docentes`}
          </button>
        )}
      </div>
      <p className="mb-1 mt-2 text-sm text-muted">As linhas são as dos projetos de que cada um participa no programa{incluidos.length > 0 && ' ou, para os incluídos, as da página do programa'}. A bolsa é a que consta na base da CAPES de 2024, e o traço indica que não há bolsa informada{incluidos.length > 0 && ', como ocorre com os incluídos que não estão nessa base'}. Para ver o que significa cada sigla da bolsa ou buscar por tema em todos os programas, use a página <Link to="/professores" className="underline">Docentes</Link>.</p>
      <CorrigirProfessor />
    </section>
  );
}
