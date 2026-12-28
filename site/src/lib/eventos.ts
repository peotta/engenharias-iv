import lista from '../generated/eventos.json';
import type { Evento } from './dados';

export const eventos = lista as unknown as Evento[];
export const paginaEvento = (sigla: string) => `/evento/${encodeURIComponent(sigla)}`;
