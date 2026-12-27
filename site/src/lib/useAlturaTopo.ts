import { useLayoutEffect, useState } from 'react';

/** Altura do topo fixo do site, para o cabeçalho de uma tabela parar logo abaixo dele ao rolar. */
export function useAlturaTopo() {
  const [altura, setAltura] = useState(0);
  useLayoutEffect(() => {
    const topo = document.querySelector('header');
    if (!topo) return;
    const obs = new ResizeObserver(() => setAltura(topo.offsetHeight));
    obs.observe(topo);
    setAltura(topo.offsetHeight);
    return () => obs.disconnect();
  }, []);
  return altura;
}
