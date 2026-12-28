import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Depois de uma publicação, quem estava com a versão anterior aberta pede arquivos que não existem mais: recarrega uma vez.
window.addEventListener('vite:preloadError', (e) => {
  try {
    const ultima = Number(sessionStorage.getItem('eng4-recarga'));
    if (Date.now() - ultima < 60_000) return;
    sessionStorage.setItem('eng4-recarga', String(Date.now()));
  } catch {
    return;
  }
  e.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
