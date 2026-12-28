import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export function NaoEncontrada() {
  useEffect(() => {
    document.title = 'Página não encontrada | Engenharias IV';
  }, []);
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <Link to="/revistas" className="font-semibold text-accent underline">
        Ver todas as revistas
      </Link>
    </div>
  );
}
