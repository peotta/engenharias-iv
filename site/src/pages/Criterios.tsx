import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Estrato } from '../components/Estrato';
import { cortes, DOC_AREA, niveis, quartil } from '../lib/dados';

export function Criterios() {
  useEffect(() => {
    document.title = 'Critérios | Engenharias IV';
  }, []);
  const n = (v: number) => v.toLocaleString('pt-BR');
  return (
    <div className="max-w-3xl space-y-8">
      <section>
        <h1 className="text-2xl font-bold">Critérios</h1>
        <p className="mt-2">
          A CAPES deixou de publicar uma lista de estratos por revista. No ciclo 2025-2028, quem recebe estrato é o artigo, e cada área define os próprios ajustes. Esta página resume o que diz o{' '}
          <a href={DOC_AREA} className="text-accent underline">Documento de Área de Engenharias IV</a> e mostra como a estimativa é calculada. Vale para qualquer programa da área.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold">1. Percentil: estratos A1 a A8</h2>
        <p className="mt-2">Indicadores internacionais, como JCR e CiteScore, posicionam o artigo em oito estratos (seção 7.1, pág. 31). A coluna do quartil mostra a posição equivalente no Scopus e no JCR.</p>
        <p className="mt-2">O Documento de Área não lista os cortes. A estimativa usa os do Qualis 2017-2020 e o maior percentil entre Scopus e JCR, como naquele ciclo.</p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full border-collapse text-left">
            <thead className="bg-surface2 text-sm">
              <tr><th scope="col" className="px-4 py-2">Estrato</th><th scope="col" className="px-4 py-2">Percentil</th><th scope="col" className="px-4 py-2">Quartil</th></tr>
            </thead>
            <tbody>
              {niveis.map((i) => (
                <tr key={i} className="border-t border-line">
                  <td className="px-4 py-1.5"><Estrato valor={`A${i}`} /></td>
                  <td className="px-4 tabular-nums">{i === 8 ? `Abaixo de ${n(cortes[6])}` : `${n(cortes[i - 1])} ou mais`}</td>
                  <td className="px-4"><Estrato valor={quartil(`A${i}`)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">2. Ajustes da área: estratos E1 a E8</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li><strong>Sociedades científicas da área:</strong> artigos em revistas editadas por elas, com excelentes práticas editoriais, vão para o 3º estrato.</li>
          <li><strong>Áreas afins em bases nacionais:</strong> artigos em revistas de bases como a SciELO vão para o 4º estrato.</li>
          <li><strong>Aderência:</strong> a área verifica se o tema da revista é de Engenharia Elétrica ou Biomédica.</li>
          <li><strong>Outros fatores:</strong> número de autores, citações e outros indicadores podem mudar a posição. Não entram nesta estimativa.</li>
        </ul>
        <p className="mt-2">Na estimativa, esses ajustes não rebaixam uma revista que já alcança posição melhor pelo percentil. Sem ajuste, o estrato E repete a posição do A. Nem todas as revistas tiveram os ajustes verificados.</p>
        <p className="mt-2">Publicações com más práticas editoriais são retiradas da avaliação, seja qual for o estrato (seção 7.2, pág. 49).</p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Qual a diferença entre Q1 e E1?</h2>
        <p className="mt-2">São classificações diferentes, e a mesma revista pode ter as duas.</p>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li><strong>Q1 a Q4 (quartil):</strong> posição da revista em uma categoria do Scopus ou do JCR. Q1 reúne as 25% mais bem colocadas. A revista pode ser Q1 em uma categoria e Q2 em outra.</li>
          <li><strong>A1 a A8:</strong> a mesma ideia de posição, dividida em oito faixas em vez de quatro.</li>
          <li><strong>E1 a E8:</strong> resultado depois dos ajustes da área. São os estratos usados nas métricas da Engenharias IV (seção 7.1, págs. 31 e 32).</li>
        </ul>
        <p className="mt-2">Sem ajuste, uma revista Q1 tende a ficar em E1 ou E2. Já uma revista Q3 pode chegar a E3 se for editada por sociedade científica da área.</p>
        <p className="mt-2">O Documento de Área não explica o significado da letra E.</p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Fontes</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li><a href={DOC_AREA} className="text-accent underline">Documento de Área de Engenharias IV, 2025-2028</a></li>
          <li><a href="https://ppee.unb.br/wp-content/uploads/2026/11/Periodicos_aderentes_considerados_na_avaliaA7A3o_2025_v2.pdf" className="text-accent underline">Lista de periódicos aderentes, 2021-2024</a>, publicada pelo PPEE/UnB</li>
          <li><a href="https://ppee.unb.br/wp-content/uploads/2025/02/Informacoes-sobre-o-Qualis.pdf" className="text-accent underline">Apresentação sobre o Qualis Engenharias IV, 2017-2020</a>, publicada pelo PPEE/UnB</li>
          <li><a href="https://openalex.org" className="text-accent underline">OpenAlex</a>, para o endereço dos sites das revistas</li>
          <li>Dados abertos da CAPES sobre a produção dos programas, 2021 a 2024</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-bold">E os eventos?</h2>
        <p className="mt-2">O Documento de Área valoriza eventos organizados por sociedades científicas (seção 7.2, pág. 48), mas não traz regra de estrato para eles. Por isso este site não atribui estrato a eventos. Veja os <Link to="/eventos" className="text-accent underline">eventos mais usados pela área</Link>.</p>
      </section>
    </div>
  );
}
