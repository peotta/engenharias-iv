import { useLocation } from 'react-router-dom';

/** Abre um aviso no GitHub já com o assunto e o endereço da página. Quem envia revisa o texto antes. */
export function InformarErro({ assunto }: { assunto: string }) {
  const { pathname } = useLocation();
  const corpo = `Página: https://peotta.github.io/engenharias-iv/#${pathname}\n\nO que está errado:\n\nValor correto e página de origem:\n`;
  const url = `https://github.com/peotta/engenharias-iv/issues/new?title=${encodeURIComponent(`Correção: ${assunto}`)}&body=${encodeURIComponent(corpo)}`;
  return (
    <p className="text-sm text-muted">
      Encontrou um dado errado ou desatualizado? <a href={url} className="font-semibold text-accent underline">Informar erro</a>. O aviso é público e exige conta no GitHub.
    </p>
  );
}
