import { lazy, Suspense } from 'react';
import { PlayerPage } from './jouer/PlayerPage';

// Chargé à part, pour que les téléphones n'aient pas à le télécharger
const HostPage = lazy(() => import('./ecran/HostPage'));

function App() {
  if (window.location.pathname.startsWith('/ecran')) {
    return <Suspense><HostPage /></Suspense>;
  }
  return <PlayerPage />;
}

export default App;
