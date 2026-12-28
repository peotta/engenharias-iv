import fora from '../generated/fora-da-lista.json';
import lista from '../generated/revistas.json';
import type { Revista } from './dados';

export const revistas = lista as unknown as Revista[];
/** Mostram só a posição pelo percentil, sem estrato E. */
export const foraDaLista = fora as unknown as Revista[];
export const subareas = [...new Set(revistas.map((r) => r.subarea).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
