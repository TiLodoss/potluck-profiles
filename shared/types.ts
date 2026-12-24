// Types échangés entre le serveur et le navigateur

export type Theme = {
  id: string;
  name: string;
  emoji: string;
};

export type PortraitStatus = 'generating' | 'ready' | 'failed';

/** Ce que le donneur voit de son propre portrait */
export type GiverPortrait = {
  id: string;
  giver: string;
  recipient: string;
  description: string;
  theme: Theme;
  status: PortraitStatus;
  error?: string;
};

/** gift: paquet fermé, portrait: tout le monde devine, name: réponse affichée */
export type TurnStep = 'gift' | 'portrait' | 'name';

/** Ce que l'écran principal reçoit. Les champs secrets sont absents avant leur révélation. */
export type HostPortrait = {
  id: string;
  giver: string;
  status: PortraitStatus;
  error?: string;
  revealed: boolean;
  theme?: Theme;
  description?: string;
  recipient?: string;
};

export type HostState = {
  joinUrl: string;
  simulation: boolean;
  portraits: HostPortrait[];
  turn: { id: string; step: TurnStep } | null;
};
