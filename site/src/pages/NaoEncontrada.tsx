import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const LISTAS = [
  ['/programa', '/programas', 'Ver todos os programas'],
  ['/evento', '/eventos', 'Ver todos os eventos'],
  ['/revista', '/revistas', 'Ver todas as revistas'],
  ['/professor', '/professores', 'Ver todos os docentes'],
];

export function NaoEncontrada() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = 'Página não encontrada | Engenharias IV';
  }, []);
  // Leva à lista do tipo de página procurado. Sem tipo reconhecido, mostra todas.
  const doTipo = LISTAS.filter(([inicio]) => pathname.startsWith(inicio));
  const links = [...(doTipo.length ? doTipo : LISTAS), ['', '/', 'Ir para o início']];
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p>O endereço pode estar incompleto ou ter mudado.</p>
      <ul className="space-y-2">
        {links.map(([, para, texto]) => (
          <li key={para}>
            <Link to={para} className="font-semibold text-accent underline">{texto}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
