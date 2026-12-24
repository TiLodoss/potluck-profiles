import { useEffect, useState } from 'react';
import type { GiverPortrait } from '../../shared/types';
import { imageUrl } from '../api';
import { Gift } from '../Gift';

const MESSAGES = [
  'Les lutins mélangent les couleurs…',
  "On exagère un peu, comme demandé…",
  'Le miroir cherche ses mots…',
  'On ajoute une pincée de neige…',
  'Un lutin a renversé la peinture, on recommence ce coin-là…',
  'Dernière couche de magie…',
];

export function WaitingStep({ connectionError }: { connectionError: string }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % MESSAGES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="result">
      <Gift state="shaking" />
      <h1>Ton portrait se prépare</h1>
      <p className="result__message" key={index}>{MESSAGES[index]}</p>
      <p className="result__hint">Ça peut prendre jusqu'à 2 minutes. Tu peux verrouiller ton téléphone, le portrait t'attendra ici.</p>
      {connectionError && <p className="notice" role="status">{connectionError}</p>}
    </section>
  );
}

type FailedStepProps = {
  message: string;
  sending: boolean;
  onRetry: () => void;
  onEdit: () => void;
};

export function FailedStep({ message, sending, onRetry, onEdit }: FailedStepProps) {
  return (
    <section className="result">
      <Gift />
      <h1>Le miroir s'est embué</h1>
      <p className="notice" role="alert">{message}</p>
      <button className="button" onClick={onRetry} disabled={sending}>Réessayer</button>
      <button className="button button--quiet" onClick={onEdit} disabled={sending}>Modifier ma description</button>
    </section>
  );
}

type ReadyStepProps = {
  portrait: GiverPortrait;
  token: string;
  onStartOver: () => void;
};

export function ReadyStep({ portrait, token, onStartOver }: ReadyStepProps) {
  return (
    <section className="result">
      <h1>C'est prêt, {portrait.giver} !</h1>
      <p className="result__secret">🤫 Garde le secret jusqu'à ton tour</p>
      <img className="result__image" src={imageUrl(portrait.id, token)} alt={`Portrait de ${portrait.recipient}, thème ${portrait.theme.name}`} width="1024" height="1024" />
      <p className="result__hint">{portrait.theme.emoji} {portrait.theme.name}, pour <strong>{portrait.recipient}</strong></p>
      <button className="link-button" onClick={onStartOver}>Quelqu'un d'autre joue sur cet appareil</button>
    </section>
  );
}
