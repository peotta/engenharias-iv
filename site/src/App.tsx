import { lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Inicio } from './pages/Inicio';
import { NaoEncontrada } from './pages/NaoEncontrada';

// Cada página, com os dados que usa, só é baixada quando é aberta.
const Busca = lazy(() => import('./pages/Busca').then((m) => ({ default: m.Busca })));
const Ficha = lazy(() => import('./pages/Ficha').then((m) => ({ default: m.Ficha })));
const Eventos = lazy(() => import('./pages/Eventos').then((m) => ({ default: m.Eventos })));
const Evento = lazy(() => import('./pages/Evento').then((m) => ({ default: m.Evento })));
const Programa = lazy(() => import('./pages/Programa').then((m) => ({ default: m.Programa })));
const Programas = lazy(() => import('./pages/Programas').then((m) => ({ default: m.Programas })));
const Professores = lazy(() => import('./pages/Professores').then((m) => ({ default: m.Professores })));
const Ciberseguranca = lazy(() => import('./pages/Ciberseguranca').then((m) => ({ default: m.Ciberseguranca })));
const Criterios = lazy(() => import('./pages/Criterios').then((m) => ({ default: m.Criterios })));

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path="revistas" element={<Busca />} />
          <Route path="revista/:id" element={<Ficha />} />
          <Route path="eventos" element={<Eventos />} />
          <Route path="evento/:sigla" element={<Evento />} />
          <Route path="programa/:codigo" element={<Programa />} />
          <Route path="programas" element={<Programas />} />
          <Route path="professores" element={<Professores />} />
          <Route path="ciberseguranca" element={<Ciberseguranca />} />
          <Route path="criterios" element={<Criterios />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
