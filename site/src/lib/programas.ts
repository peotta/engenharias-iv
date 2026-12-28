import lista from '../generated/programas.json';
import type { Programa } from './dados';

export const programas = lista as unknown as Programa[];
