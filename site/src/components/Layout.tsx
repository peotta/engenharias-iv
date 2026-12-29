import { Suspense, useEffect, useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { Falha } from './Falha';
import { Logo } from './Logo';

export function Layout() {
  const [escuro, setEscuro] = useState(() => document.documentElement.classList.contains('dark'));
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  function alternar() {
    const novo = !escuro;
    setEscuro(novo);
    document.documentElement.classList.toggle('dark', novo);
    try {
      localStorage.setItem('eng4-tema', novo ? 'escuro' : 'claro');
    } catch {
      /* sem armazenamento */
    }
  }

  const aba = ({ isActive }: { isActive: boolean }) => `rounded-lg px-2 py-1 font-semibold sm:px-3 hover:bg-white/10 ${isActive ? 'underline underline-offset-4' : ''}`;

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('conteudo')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
      >
        Pular para o conteúdo
      </a>
      <header className="sticky top-0 z-20 border-b border-white/15 bg-brand text-white">
        <div className="mx-auto flex max-w-[80rem] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5">
          <Link to="/" className="flex min-w-0 items-center gap-2.5 text-lg font-bold leading-tight">
            <Logo className="h-11 w-11 shrink-0" />
            <span>
              Engenharias IV
              <span className="block text-sm font-normal opacity-80">Revistas, eventos, programas e docentes</span>
            </span>
          </Link>
          <button type="button" onClick={alternar} className="ml-auto min-h-9 xl:order-last xl:ml-0 whitespace-nowrap rounded-lg border border-white/40 px-2 text-sm font-semibold sm:px-3 sm:text-base hover:bg-white/10">
            Tema: {escuro ? 'escuro' : 'claro'}
          </button>
          <nav aria-label="Principal" className="-mx-2 flex w-full flex-wrap items-center gap-1 xl:mx-0 xl:ml-auto xl:w-auto">
            <NavLink to="/" end className={aba}>
              Início
            </NavLink>
            <NavLink to="/revistas" className={aba}>
              Revistas
            </NavLink>
            <NavLink to="/eventos" className={aba}>
              Eventos
            </NavLink>
            <NavLink to="/programas" className={aba}>
              Programas
            </NavLink>
            <NavLink to="/professores" className={aba}>
              Docentes
            </NavLink>
            <NavLink to="/ciberseguranca" className={aba}>
              Cibersegurança
            </NavLink>
            <NavLink to="/criterios" className={aba}>
              Critérios
            </NavLink>
          </nav>
        </div>
      </header>
      <p className="border-b border-line bg-surface2 px-4 py-2 text-center text-sm">
        {pathname.startsWith('/professores') ? (
          <><strong>Dados da CAPES de 2024, completados com as páginas dos programas.</strong> Este site não é oficial.</>
        ) : pathname.startsWith('/programa') ? (
          <><strong>Notas e números da CAPES, reproduzidos dos dados publicados.</strong> Este site não é oficial.</>
        ) : pathname.startsWith('/evento') ? (
          <><strong>Trabalhos declarados à CAPES de 2021 a 2024. Eventos não recebem estrato.</strong> Este site não é oficial.</>
        ) : (
          <><strong>Os estratos são estimativas não oficiais.</strong> A classificação final cabe à comissão da área.</>
        )}
      </p>
      <main id="conteudo" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[80rem] flex-1 px-4 py-6 outline-none">
        <Falha key={pathname}>
          <Suspense fallback={<p role="status" className="min-h-screen text-muted">Carregando...</p>}>
            <Outlet />
          </Suspense>
        </Falha>
      </main>
      <footer className="border-t border-line bg-surface">
        <p className="mx-auto max-w-[80rem] px-4 py-4 text-center text-sm text-muted">
          Projeto independente de <a className="underline" href="https://peotta.github.io/">Prof. Dr. Laerte Peotta de Melo</a>, sem vínculo com a CAPES. Inspirado no{' '}
          <a className="underline" href="https://qualiscomp.com/">
            QualisComp
          </a>
          , de Computação.
        </p>
      </footer>
    </div>
  );
}
