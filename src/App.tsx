import { tr } from './i18n/tr';

export function App() {
  return (
    <main className="stage" aria-label={tr.appName}>
      <div className="shape" aria-hidden="true" />
    </main>
  );
}
