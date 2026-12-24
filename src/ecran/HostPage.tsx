import { useCallback, useEffect, useState } from 'react';
import type { HostState } from '../../shared/types';
import { callApi, getMessage } from '../api';
import { load, save } from '../storage';
import { Gallery } from './Gallery';
import { Lobby } from './Lobby';
import { Turn } from './Turn';
import './host.css';

const RECONNECT_MS = 3000;

/** Garde le jeton et le retire de l'adresse, qui serait visible sur la télé */
function readToken(): string {
  const token = new URLSearchParams(window.location.search).get('jeton');
  if (!token) return load<string>('animateur') ?? '';
  save('animateur', token);
  window.history.replaceState(null, '', '/ecran');
  return token;
}

// Lu une seule fois: le jeton quitte l'adresse dès la première lecture
const TOKEN = readToken();

export default function HostPage() {
  const [state, setState] = useState<HostState | null>(null);
  const [connected, setConnected] = useState(true);
  const [showGallery, setShowGallery] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let source: EventSource;
    let timer: number;
    const connect = () => {
      source = new EventSource(`/api/soiree/evenements?jeton=${TOKEN}`);
      source.onmessage = (event) => {
        setState(JSON.parse(event.data) as HostState);
        setConnected(true);
      };
      source.onerror = () => {
        setConnected(false);
        // Le navigateur se reconnecte seul, sauf après un refus du serveur
        if (source.readyState === EventSource.CLOSED) timer = window.setTimeout(connect, RECONNECT_MS);
      };
    };
    connect();
    return () => {
      clearTimeout(timer);
      source.close();
    };
  }, []);

  const send = useCallback(async (method: string, path: string, body?: unknown) => {
    try {
      await callApi(method, `/soiree${path}`, { token: TOKEN, body });
      setError('');
    } catch (problem) {
      setError(getMessage(problem));
    }
  }, []);

  const setTurn = useCallback((turn: HostState['turn']) => {
    void send('POST', '/tour', turn ?? { id: null });
  }, [send]);

  const removePortrait = (id: string) => void send('DELETE', `/portraits/${id}`);

  const current = state?.portraits.find((portrait) => portrait.id === state.turn?.id);

  return (
    <div className="host">
      {(!connected || error) && (
        <p className="notice host__notice" role="alert">
          {connected ? error : "Connexion au serveur perdue, on réessaie… Si ça dure, rouvre le lien de l'écran principal affiché dans le terminal."}
        </p>
      )}
      {state?.simulation && <span className="host__simulation" role="status">Simulation</span>}
      {state && (
        state.turn && current ? (
          <Turn key={current.id} portrait={current} step={state.turn.step} token={TOKEN} onChange={setTurn} />
        ) : showGallery ? (
          <Gallery portraits={state.portraits.filter((portrait) => portrait.revealed)} token={TOKEN} onClose={() => setShowGallery(false)} />
        ) : (
          <Lobby
            state={state}
            onStart={(id) => setTurn({ id, step: 'gift' })}
            onRemove={removePortrait}
            onShowGallery={() => setShowGallery(true)}
          />
        )
      )}
    </div>
  );
}
