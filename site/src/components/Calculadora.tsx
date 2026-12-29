import { useState } from 'react';
import { cortes, quartil, simular } from '../lib/dados';
import { Estrato } from './Estrato';

const campo = 'mt-1 min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base';
/** Vazio vira nulo e texto inválido vira NaN. */
const ler = (t: string) => {
  const s = t.trim().replace(',', '.');
  if (!s) return null;
  return /^\d{1,3}(\.\d+)?$/.test(s) && Number(s) <= 100 ? Number(s) : NaN;
};

/** Refaz a estimativa passo a passo no navegador. Começa com o exemplo da página. Nada é enviado nem guardado. */
export function Calculadora() {
  const [scopus, setScopus] = useState('55');
  const [jcr, setJcr] = useState('40');
  const [piso, setPiso] = useState(0);
  const valores = [ler(scopus), ler(jcr)];
  const erro = valores.some((v) => Number.isNaN(v));
  const maior = erro || valores.every((v) => v === null) ? null : Math.max(...valores.map((v) => v ?? 0));
  const res = maior === null ? null : simular(maior, piso || null);
  const n = (v: number) => v.toLocaleString('pt-BR');
  const faixa = (a: number) => (a === 8 ? `Abaixo de ${n(cortes[6])}` : a === 1 ? `${n(cortes[0])} ou mais` : `A partir de ${n(cortes[a - 1])} e abaixo de ${n(cortes[a - 2])}`);
  return (
    <div className="mt-3 rounded-lg border border-line bg-surface p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_2fr]">
        {([['Percentil Scopus', scopus, setScopus], ['Percentil JCR', jcr, setJcr]] as const).map(([nome, valor, mudar]) => (
          <label key={nome} className="block text-sm font-semibold">
            {nome}
            <input inputMode="decimal" autoComplete="off" value={valor} onChange={(e) => mudar(e.target.value)} placeholder="0 a 100" aria-invalid={Number.isNaN(ler(valor))} className={`${campo} font-normal tabular-nums placeholder:text-muted`} />
          </label>
        ))}
        <label className="block text-sm font-semibold">
          Ajuste da área
          <select value={piso} onChange={(e) => setPiso(Number(e.target.value))} className={`${campo} font-normal`}>
            <option value={0}>Nenhum</option>
            <option value={3}>Sociedade científica nacional da área</option>
            <option value={4}>Área afim em base nacional (SciELO)</option>
          </select>
        </label>
      </div>
      <div role="status" className="mt-4">
        {res && maior !== null ? (
          <ol className="grid divide-y divide-line border-t border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <li className="py-3 sm:pr-4">
              <span className="block text-sm font-semibold">1. Maior percentil</span>
              <span className="my-1 flex h-12 items-center text-2xl font-bold tabular-nums">{n(maior)}</span>
              <span className="block text-sm text-muted">{valores.includes(null) ? 'Só um percentil informado.' : valores[0] === valores[1] ? 'Os dois são iguais.' : `Vale o ${valores[0] === maior ? 'Scopus' : 'JCR'}, que é o maior.`}</span>
            </li>
            <li className="py-3 sm:px-4">
              <span className="block text-sm font-semibold">2. Faixa do percentil</span>
              <span className="my-1 flex h-12 items-center gap-2"><Estrato valor={`A${res.a}`} grande /> <Estrato valor={quartil(`A${res.a}`)} grande /></span>
              <span className="block text-sm text-muted">{faixa(res.a)}.</span>
            </li>
            <li className="py-3 sm:pl-4">
              <span className="block text-sm font-semibold">3. Depois do ajuste</span>
              <span className="my-1 flex h-12 items-center"><Estrato valor={`E${res.e}`} grande /></span>
              <span className="block text-sm text-muted">{!piso ? 'Sem ajuste, repete a posição do A.' : piso < res.a ? `O ajuste leva ao ${piso}º estrato.` : 'O percentil já garante posição igual ou melhor.'}</span>
            </li>
          </ol>
        ) : (
          <p className={erro ? 'text-warn' : 'text-muted'}>{erro ? 'Digite números de 0 a 100.' : 'Digite pelo menos um percentil.'}</p>
        )}
      </div>
      <p className="mt-2 text-sm text-muted">Estimativa não oficial, para revista aderente à área. Os números ficam só no seu navegador.</p>
    </div>
  );
}
