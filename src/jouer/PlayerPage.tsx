import { useEffect, useState } from 'react';
import type { GiverPortrait, Theme } from '../../shared/types';
import { ApiError, callApi, getMessage } from '../api';
import { load, save } from '../storage';
import { PortraitForm, type Draft } from './PortraitForm';
import { FailedStep, ReadyStep, WaitingStep } from './ResultSteps';
import './player.css';

type Ticket = { id: string; token: string };

const POLL_MS = 2500;
const EMPTY_DRAFT: Draft = { step: 'who', giver: '', recipient: '', theme: '', description: '' };

function readCode(): string {
  const code = new URLSearchParams(window.location.search).get('code');
  if (code) save('code', code);
  return code ?? load<string>('code') ?? '';
}

export function PlayerPage() {
  const [code, setCode] = useState(readCode);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [draft, setDraft] = useState<Draft>(() => load<Draft>('brouillon') ?? EMPTY_DRAFT);
  const [ticket, setTicket] = useState<Ticket | null>(() => load<Ticket>('billet'));
  const [portrait, setPortrait] = useState<GiverPortrait | null>(null);
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => save('brouillon', draft), [draft]);
  useEffect(() => save('billet', ticket), [ticket]);
  useEffect(() => save('code', code), [code]);

  // Les thèmes, redemandés tant que le serveur ne répond pas
  useEffect(() => {
    if (themes.length > 0) return;
    let timer: number;
    const fetchThemes = () => {
      callApi<Theme[]>('GET', '/themes').then(setThemes, () => {
        timer = window.setTimeout(fetchThemes, POLL_MS);
      });
    };
    fetchThemes();
    return () => clearTimeout(timer);
  }, [themes.length]);

  // Suit le portrait jusqu'à ce qu'il soit prêt ou échoué
  const settled = portrait !== null && portrait.status !== 'generating';
  useEffect(() => {
    if (!ticket || settled) return;
    let stopped = false;
    let timer: number;
    const check = async () => {
      try {
        const next = await callApi<GiverPortrait>('GET', `/portraits/${ticket.id}`, { token: ticket.token });
        if (stopped) return;
        setPortrait(next);
        setError('');
      } catch (problem) {
        if (stopped) return;
        if (problem instanceof ApiError && (problem.status === 404 || problem.status === 403)) {
          // Portrait retiré par l'animateur: retour au formulaire, texte conservé
          setTicket(null);
          setPortrait(null);
          return;
        }
        setError(getMessage(problem));
      }
      timer = window.setTimeout(check, POLL_MS);
    };
    void check();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [ticket, settled]);

  const submit = async () => {
    setSending(true);
    setError('');
    const { giver, recipient, theme, description } = draft;
    try {
      if (ticket) {
        setPortrait(await callApi<GiverPortrait>('POST', `/portraits/${ticket.id}/reessayer`, { token: ticket.token, body: { theme, description } }));
      } else {
        const created = await callApi<{ token: string; portrait: GiverPortrait }>('POST', '/portraits', {
          body: { code, giver, recipient, theme, description },
        });
        setPortrait(created.portrait);
        setTicket({ id: created.portrait.id, token: created.token });
      }
      setEditing(false);
      window.scrollTo(0, 0);
    } catch (problem) {
      if (ticket && problem instanceof ApiError && (problem.status === 404 || problem.status === 409)) {
        // Déjà relancé ou retiré par l'animateur: on redemande l'état réel au serveur
        setPortrait(null);
        setEditing(false);
      } else {
        setError(getMessage(problem));
      }
    } finally {
      setSending(false);
    }
  };

  const startOver = () => {
    if (!window.confirm('Laisser la place à une autre personne ? Ton portrait reste dans la partie, mais tu ne le verras plus ici.')) return;
    setTicket(null);
    setPortrait(null);
    setDraft(EMPTY_DRAFT);
    setError('');
  };

  const editFailed = () => {
    setEditing(true);
    setError('');
    setDraft({ ...draft, step: 'description' });
  };

  return (
    <div className="player">
      <header className="player__header">
        <span className="brand">Le Miroir aux Mots</span>
      </header>
      <main className="player__main">
        {!ticket || editing ? (
          <PortraitForm
            draft={draft}
            onChange={(changes) => { setDraft((current) => ({ ...current, ...changes })); setError(''); }}
            themes={themes}
            code={code}
            onCodeChange={setCode}
            peopleLocked={editing}
            sending={sending}
            error={error}
            onSubmit={submit}
          />
        ) : portrait?.status === 'ready' ? (
          <ReadyStep portrait={portrait} token={ticket.token} onStartOver={startOver} />
        ) : portrait?.status === 'failed' ? (
          <FailedStep message={error || portrait.error || ''} sending={sending} onRetry={submit} onEdit={editFailed} />
        ) : (
          <WaitingStep connectionError={error} />
        )}
      </main>
    </div>
  );
}
