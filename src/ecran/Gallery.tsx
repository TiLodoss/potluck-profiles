import { useRef, useState } from 'react';
import type { HostPortrait } from '../../shared/types';
import { imageUrl } from '../api';

type GalleryProps = {
  portraits: HostPortrait[];
  token: string;
  onClose: () => void;
};

export function Gallery({ portraits, token, onClose }: GalleryProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<HostPortrait | null>(null);

  const open = (portrait: HostPortrait) => {
    setSelected(portrait);
    dialog.current?.showModal();
  };

  return (
    <main className="gallery">
      <header>
        <h1>La galerie</h1>
        <button className="button button--quiet" onClick={onClose}>Retour au salon</button>
      </header>
      <ul>
        {portraits.map((portrait) => (
          <li key={portrait.id}>
            <button onClick={() => open(portrait)}>
              <img src={imageUrl(portrait.id, token)} alt="" width="1024" height="1024" />
              <strong>{portrait.recipient}</strong>
              <span>par {portrait.giver}</span>
            </button>
          </li>
        ))}
      </ul>
      {/* Un clic n'importe où ou Échap referme le portrait */}
      <dialog ref={dialog} className="gallery__zoom" onClick={() => dialog.current?.close()} aria-label="Portrait agrandi">
        {selected && <>
          <img src={imageUrl(selected.id, token)} alt={`Portrait de ${selected.recipient}`} width="1024" height="1024" />
          <div>
            <h2>{selected.recipient}</h2>
            <p>{selected.description}</p>
            <button className="button">Fermer</button>
          </div>
        </>}
      </dialog>
    </main>
  );
}
