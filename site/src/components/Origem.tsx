// Site com links de propaganda injetados em 29/12/2026, sinal de invasão: a fonte é citada, sem link. Rever quando for limpo.
const SEM_LINK = 'https://mestrado.ifce.edu.br/';

/** Fonte do vínculo que não consta na base da CAPES de 2024 e foi incluído pela página do programa. */
export function Origem({ origem, categoria }: { origem?: string; categoria?: string }) {
  if (!origem) return null;
  return (
    <span className="block text-sm font-normal text-muted">
      Docente {categoria ? `${categoria.toLowerCase()}, ` : ''}conforme a {origem.startsWith(SEM_LINK) ? 'página do programa' : <a href={origem} className="underline">página do programa</a>}
    </span>
  );
}
