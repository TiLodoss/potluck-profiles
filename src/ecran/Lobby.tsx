import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import type { HostPortrait, HostState } from '../../shared/types';

type LobbyProps = {
  state: HostState;
  onStart: (id: string) => void;
  onRemove: (id: string) => void;
  onShowGallery: () => void;
};

export function Lobby({ state, onStart, onRemove, onShowGallery }: LobbyProps) {
  const { joinUrl, portraits } = state;
  const [qrCode, setQrCode] = useState('');
  const url = new URL(joinUrl);
  const revealed = portraits.filter((portrait) => portrait.revealed).length;
  const finished = portraits.length > 0 && revealed === portraits.length;

  useEffect(() => {
    void QRCode.toDataURL(joinUrl, { width: 640, margin: 2, color: { dark: '#071a16', light: '#fffaf0' } }).then(setQrCode);
  }, [joinUrl]);

  const remove = (portrait: HostPortrait) => {
    if (window.confirm(`Retirer le portrait de ${portrait.giver} de la partie ?`)) onRemove(portrait.id);
  };

  return (
    <main className="lobby">
      <section className="lobby__join">
        <h1 className="brand">Le Miroir aux Mots</h1>
        <p>Scanne le code pour préparer ton portrait</p>
        {qrCode && <img src={qrCode} alt="Code QR pour participer" width="640" height="640" />}
        <p className="lobby__address">
          ou va à <strong>{url.host}</strong><br />
          avec le code <strong className="lobby__code">{url.searchParams.get('code')}</strong>
        </p>
      </section>

      <section className="lobby__people">
        <h2>{portraits.length === 0 ? 'On attend les premiers donneurs…' : finished ? 'Tout le monde est passé !' : 'À qui le tour ?'}</h2>
        <ul>
          {portraits.map((portrait) => (
            <li key={portrait.id} className={portrait.revealed ? 'person person--done' : 'person'}>
              <span className="person__name">{portrait.giver}</span>
              {portrait.status === 'generating' && <span className="person__status">prépare son portrait…</span>}
              {portrait.status === 'failed' && <span className="person__status person__status--failed">doit réessayer sur son téléphone</span>}
              {portrait.status === 'ready' && (
                <button className={portrait.revealed ? 'button button--quiet' : 'button'} onClick={() => onStart(portrait.id)}>
                  {portrait.revealed ? 'Revoir' : "C'est son tour"}
                </button>
              )}
              <button className="person__remove" onClick={() => remove(portrait)} aria-label={`Retirer le portrait de ${portrait.giver}`}>✕</button>
            </li>
          ))}
        </ul>
        <div className="lobby__actions">
          {revealed > 0 && <button className={finished ? 'button' : 'button button--quiet'} onClick={onShowGallery}>Voir la galerie</button>}
          <button className="link-button" onClick={toggleFullscreen}>Plein écran</button>
          <a className="link-button" href={`/jouer${url.search}`} target="_blank" rel="noreferrer">Jouer sur cet ordinateur</a>
        </div>
      </section>
    </main>
  );
}

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen();
}
