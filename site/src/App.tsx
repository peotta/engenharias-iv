import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Busca } from './pages/Busca';
import { Criterios } from './pages/Criterios';
import { Ficha, NaoEncontrada } from './pages/Ficha';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Busca />} />
          <Route path="revista/:id" element={<Ficha />} />
          <Route path="criterios" element={<Criterios />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
