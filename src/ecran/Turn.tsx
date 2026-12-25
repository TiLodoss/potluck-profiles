import { useCallback, useEffect, useRef, useState } from 'react';
import type { HostPortrait, HostState, TurnStep } from '../../shared/types';
import { imageUrl } from '../api';
import { Gift } from '../Gift';

const STEPS: TurnStep[] = ['gift', 'portrait', 'name'];
const NEXT_LABELS: Record<TurnStep, string> = {
  gift: 'Ouvrir le cadeau',
  portrait: 'Révéler le nom',
  name: 'Au suivant !',
};
// PageUp et PageDown sont les touches des télécommandes de présentation
const NEXT_KEYS = [' ', 'Enter', 'ArrowRight', 'PageDown'];
const PREVIOUS_KEYS = ['ArrowLeft', 'PageUp'];
// Un double clic ouvrirait le cadeau et révélerait le nom du même coup
const MIN_STEP_MS = 1000;

type TurnProps = {
  portrait: HostPortrait;
  step: TurnStep;
  token: string;
  onChange: (turn: HostState['turn']) => void;
};

export function Turn({ portrait, step, token, onChange }: TurnProps) {
  const { id } = portrait;
  const opened = step !== 'gift';
  // La description aide beaucoup à deviner: l'animateur choisit quand la montrer
  const [hintShown, setHintShown] = useState(false);
  const showDescription = hintShown || step === 'name';
  const longText = (portrait.description?.length ?? 0) > 180;

  const stepStart = useRef(0);
  useEffect(() => {
    stepStart.current = Date.now();
  }, [step]);

  const move = useCallback((offset: 1 | -1) => {
    if (offset === 1 && Date.now() - stepStart.current < MIN_STEP_MS) return;
    const next = STEPS[STEPS.indexOf(step) + offset];
    onChange(next ? { id, step: next } : null);
  }, [id, step, onChange]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onChange(null);
      if (event.key === 'ArrowDown' && step === 'portrait') setHintShown(true);
      const isNext = NEXT_KEYS.includes(event.key);
      if (!isNext && !PREVIOUS_KEYS.includes(event.key)) return;
      // Évite aussi que la touche active le dernier bouton cliqué
      event.preventDefault();
      if (!event.repeat) move(isNext ? 1 : -1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [move, onChange, step]);

  return (
    <main className={`turn turn--${step}`}>
      <h1 className="turn__giver">Le cadeau de {portrait.giver}</h1>

      <div className="turn__stage">
        <div className="turn__picture">
          {opened && <img src={imageUrl(id, token)} alt="Portrait mystère" width="1024" height="1024" />}
          <Gift state={opened ? 'open' : 'shaking'} />
        </div>
        {opened && (
          <div className="turn__text">
            {portrait.theme && <p className="turn__theme">{portrait.theme.emoji} {portrait.theme.name}</p>}
            {showDescription
              ? <blockquote className={longText ? 'turn__description turn__description--long' : 'turn__description'}>{portrait.description}</blockquote>
              : <button className="button button--quiet turn__hint" onClick={() => setHintShown(true)}>Voir la description</button>}
            <div className="turn__answer" aria-live="polite">
              {step === 'name'
                ? <p className="turn__name" key="name"><small>C'est</small> {portrait.recipient}{'\u00a0'}!</p>
                : <p className="turn__question" key="question">Mais qui est-ce ?</p>}
            </div>
          </div>
        )}
      </div>

      <nav className="turn__controls">
        <button className="link-button" onClick={() => move(-1)}>{step === 'gift' ? 'Retour au salon' : 'Étape précédente'}</button>
        <button className="button" onClick={() => move(1)}>{NEXT_LABELS[step]}</button>
      </nav>
    </main>
  );
}
