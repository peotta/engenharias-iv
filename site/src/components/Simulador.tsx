import { useState } from 'react';
import { quartil, simular } from '../lib/dados';
import { Estrato } from './Estrato';

/** Calcula o estrato no navegador a partir do percentil digitado. Nada é enviado nem guardado. */
export function Simulador({ piso }: { piso: number | null }) {
  const [texto, setTexto] = useState('');
  const limpo = texto.trim().replace(',', '.');
  const valor = /^\d{1,3}(\.\d+)?$/.test(limpo) ? Number(limpo) : NaN;
  const valido = valor >= 0 && valor <= 100;
  const res = valido ? simular(valor, piso) : null;
  return (
    <div className="mt-4 rounded-lg border border-line bg-surface p-4">
      <label className="block font-semibold" htmlFor="percentil">Percentil da revista</label>
      <input
        id="percentil"
        inputMode="decimal"
        autoComplete="off"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="0 a 100"
        aria-describedby="percentil-ajuda"
        aria-invalid={Boolean(limpo) && !valido}
        className="mt-1 min-h-11 w-32 rounded-lg border border-line bg-surface px-3 text-base tabular-nums placeholder:text-muted"
      />
      <div role="status" className="mt-3">
        {res && (
          <>
            <p className="flex flex-wrap items-center gap-2">
              Quartil: <Estrato valor={quartil(`A${res.a}`)} /> Percentil: <Estrato valor={`A${res.a}`} /> Estimativa: <Estrato valor={`E${res.e}`} />
            </p>
            <p className="mt-2">
              {piso && piso < res.a
                ? `O ajuste da área leva a revista ao ${piso}º estrato.`
                : piso
                  ? 'O percentil já garante posição igual ou melhor que o ajuste da área.'
                  : 'Nenhum ajuste da área identificado, então o estrato E repete a posição do A.'}
            </p>
          </>
        )}
        {limpo && !valido && <p className="text-warn">Digite um número de 0 a 100.</p>}
      </div>
      <p id="percentil-ajuda" className="mt-3 text-sm text-muted">
        Consulte em <a href="https://www.scopus.com/sources" className="text-accent underline">scopus.com/sources</a>, na coluna do maior percentil, ou no JCR pelo Portal de Periódicos da CAPES. Se tiver os dois, use o maior. O número fica só no seu navegador.
      </p>
    </div>
  );
}
