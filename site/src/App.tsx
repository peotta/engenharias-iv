import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Busca } from './pages/Busca';
import { Criterios } from './pages/Criterios';
import { Eventos } from './pages/Eventos';
import { Ciberseguranca } from './pages/Ciberseguranca';
import { Inicio } from './pages/Inicio';
import { Programa } from './pages/Programa';
import { Programas } from './pages/Programas';
import { Ficha, NaoEncontrada } from './pages/Ficha';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path="revistas" element={<Busca />} />
          <Route path="revista/:id" element={<Ficha />} />
          <Route path="eventos" element={<Eventos />} />
          <Route path="programa/:codigo" element={<Programa />} />
          <Route path="programas" element={<Programas />} />
          <Route path="ciberseguranca" element={<Ciberseguranca />} />
          <Route path="criterios" element={<Criterios />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
