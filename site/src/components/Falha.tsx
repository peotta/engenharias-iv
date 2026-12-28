import { Component, type ReactNode } from 'react';

/** Aparece quando uma parte do site não carrega, por falta de conexão ou por versão antiga aberta no navegador. */
export class Falha extends Component<{ children: ReactNode }, { erro: boolean }> {
  state = { erro: false };
  static getDerivedStateFromError() {
    return { erro: true };
  }
  render() {
    if (!this.state.erro) return this.props.children;
    return (
      <div role="alert" className="space-y-3">
        <h1 className="text-2xl font-bold">Não foi possível abrir esta página</h1>
        <p>Verifique a conexão e tente de novo.</p>
        <button type="button" onClick={() => window.location.reload()} className="min-h-11 rounded-lg bg-accent px-4 font-semibold text-accent-ink">Recarregar</button>
      </div>
    );
  }
}
