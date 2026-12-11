import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import './style.css';

registerSW({ immediate: true });

// Eşzamanlı çizim: sayfa 'load' olduğunda dinleyiciler hazır olsun, ilk tuş kaybolmasın.
const root = createRoot(document.getElementById('root')!);
flushSync(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
