import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { QuemPublica } from '../lib/dados';
import { programas } from '../lib/programas';

const PRIMEIROS = 10;

/** Tabela das páginas de evento e de revista: os 10 programas que mais publicam e um botão para abrir o restante. */
export function ProgramasQuePublicam({ dados, oque }: { dados: QuemPublica; oque: string }) {
  const [tudo, setTudo] = useState(false);
  const { publicam, semPagina } = dados;
  const { programas: outros, registros: deOutros } = semPagina;
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">Programas que publicam aqui</h2>
      {publicam.length > 0 && (
        <div className="overflow-clip rounded-lg border border-line bg-surface">
          <table id="programas" className="w-full border-collapse text-left">
            <thead className="bg-brand text-white text-sm">
              <tr>
                <th scope="col" className="px-3 py-2 sm:px-4">Programa</th>
                <th scope="col" className="px-2 py-2 pr-3 text-center sm:pr-4">Registros</th>
              </tr>
            </thead>
            <tbody>
              {(tudo ? publicam : publicam.slice(0, PRIMEIROS)).map((x) => {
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
          {publicam.length > PRIMEIROS && (
            <button type="button" aria-expanded={tudo} aria-controls="programas" onClick={() => setTudo(!tudo)} className="min-h-11 w-full border-t border-line bg-surface2 px-4 font-semibold text-accent hover:underline">
              {tudo ? `Mostrar só os ${PRIMEIROS} primeiros` : `Mostrar todos os ${publicam.length} programas`}
            </button>
          )}
        </div>
      )}
      <p className="mt-2 text-sm text-muted">
        {oque} à CAPES de 2021 a 2024.
        {outros > 0 && ` ${publicam.length ? (outros === 1 ? 'Outro programa' : `Outros ${outros} programas`) : outros === 1 ? 'Um programa' : `${outros} programas`} da base, sem página no site, ${outros === 1 ? 'soma' : 'somam'} ${deOutros} ${deOutros === 1 ? 'registro' : 'registros'}.`} O número não mede a qualidade do programa.
      </p>
    </section>
  );
}
