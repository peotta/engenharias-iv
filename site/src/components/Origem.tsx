/** Fonte do vínculo que não consta na base da CAPES de 2024 e foi incluído pela página do programa. */
export function Origem({ origem, categoria }: { origem?: string; categoria?: string }) {
  if (!origem) return null;
  return (
    <span className="block text-sm font-normal text-muted">
      Docente {categoria ? `${categoria.toLowerCase()}, ` : ''}conforme a <a href={origem} className="underline">página do programa</a>
    </span>
  );
}
