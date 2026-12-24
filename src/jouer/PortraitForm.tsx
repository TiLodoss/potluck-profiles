import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Theme } from '../../shared/types';

export type Draft = {
  step: 'who' | 'theme' | 'description';
  giver: string;
  recipient: string;
  theme: string;
  description: string;
};

const STEPS: Draft['step'][] = ['who', 'theme', 'description'];
const IDEAS = ['Son pire talent : ', 'Ce que cette personne mange toujours : ', 'Son obsession du moment : ', 'Sa façon de danser : '];
const MAX_DESCRIPTION = 500;

type PortraitFormProps = {
  draft: Draft;
  onChange: (changes: Partial<Draft>) => void;
  themes: Theme[];
  code: string;
  onCodeChange: (code: string) => void;
  /** Vrai quand on corrige un portrait échoué: les prénoms ne changent plus */
  peopleLocked: boolean;
  sending: boolean;
  error: string;
  onSubmit: () => void;
};

export function PortraitForm({ draft, onChange, themes, code, onCodeChange, peopleLocked, sending, error, onSubmit }: PortraitFormProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const firstRender = useRef(true);
  // Demandé seulement à ceux qui arrivent sans le code QR
  const [askCode] = useState(!code);
  const position = STEPS.indexOf(draft.step);
  const canGoBack = position > (peopleLocked ? 1 : 0);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [draft.step]);

  const complete = {
    who: draft.giver.trim() !== '' && draft.recipient.trim() !== '' && code.trim() !== '',
    theme: themes.some((theme) => theme.id === draft.theme),
    description: draft.description.trim() !== '',
  }[draft.step];

  const next = (event: FormEvent) => {
    event.preventDefault();
    if (!complete || sending) return;
    if (draft.step === 'description') onSubmit();
    else onChange({ step: STEPS[position + 1] });
  };

  const addIdea = (idea: string) => {
    const separator = draft.description && !draft.description.endsWith('\n') ? '\n' : '';
    onChange({ description: (draft.description + separator + idea).slice(0, MAX_DESCRIPTION) });
    textarea.current?.focus();
  };

  return (
    <form className="form" onSubmit={next}>
      <div className="form__progress" role="img" aria-label={`Étape ${position + 1} sur ${STEPS.length}`}>
        {STEPS.map((step, index) => <span key={step} className={index <= position ? 'is-done' : ''} />)}
      </div>

      {draft.step === 'who' && <>
        <h1 ref={heading} tabIndex={-1}>Qui as-tu pigé ?</h1>
        <p className="form__intro">Décris cette personne, et l'IA en fera un portrait que tout le monde devra deviner.</p>
        <label className="field">
          <span>Ton prénom</span>
          <input value={draft.giver} onChange={(event) => onChange({ giver: event.target.value })} maxLength={40} autoComplete="given-name" />
        </label>
        <label className="field">
          <span>Le prénom de la personne pigée</span>
          <input value={draft.recipient} onChange={(event) => onChange({ recipient: event.target.value })} maxLength={40} autoComplete="off" />
          <small>🤫 Il reste secret jusqu'à la révélation.</small>
        </label>
        {askCode && <label className="field">
          <span>Le code affiché à l'écran</span>
          <input className="field__code" value={code} onChange={(event) => onCodeChange(event.target.value.toUpperCase())} maxLength={6} autoComplete="off" autoCapitalize="characters" />
        </label>}
      </>}

      {draft.step === 'theme' && <>
        <h1 ref={heading} tabIndex={-1}>Choisis un thème</h1>
        {themes.length === 0 && <p className="form__intro">Chargement des thèmes…</p>}
        <div className="themes" role="radiogroup" aria-label="Thème">
          {themes.map((theme) => (
            <label key={theme.id} className="theme">
              <input type="radio" name="theme" value={theme.id} checked={draft.theme === theme.id} onChange={() => onChange({ theme: theme.id })} />
              <span className="theme__emoji" aria-hidden="true">{theme.emoji}</span>
              <span>{theme.name}</span>
            </label>
          ))}
        </div>
      </>}

      {draft.step === 'description' && <>
        <h1 ref={heading} tabIndex={-1}>Décris cette personne</h1>
        <p className="form__intro">Avec amour et exagération, mais <strong>sans écrire son nom</strong>.</p>
        <div className="field">
          <textarea
            ref={textarea}
            aria-label="Description"
            value={draft.description}
            onChange={(event) => onChange({ description: event.target.value })}
            maxLength={MAX_DESCRIPTION}
            rows={6}
            placeholder="Chante faux sous la douche, collectionne les bas dépareillés…"
          />
          <small className="field__count">{draft.description.length} / {MAX_DESCRIPTION}</small>
        </div>
        <div className="ideas" role="group" aria-label="Idées pour commencer">
          {IDEAS.map((idea) => <button key={idea} type="button" onClick={() => addIdea(idea)}>+ {idea.replace(' : ', '')}</button>)}
        </div>
      </>}

      {error && <p className="notice" role="alert">{error}</p>}

      <div className="form__actions">
        {canGoBack && <button type="button" className="button button--quiet" onClick={() => onChange({ step: STEPS[position - 1] })}>Retour</button>}
        <button className="button" disabled={!complete || sending}>
          {draft.step !== 'description' ? 'Continuer' : sending ? 'Envoi…' : 'Créer le portrait'}
        </button>
      </div>
    </form>
  );
}
