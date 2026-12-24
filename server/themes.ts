import type { Theme } from '../shared/types.ts';

type ThemeWithPrompt = Theme & { prompt: string };

// Pour ajouter un thème, il suffit d'ajouter une entrée ici.
export const THEMES: ThemeWithPrompt[] = [
  { id: 'elfe', name: 'Elfe de Noël', emoji: '🧝', prompt: "un elfe de Noël en costume vert et rouge, dans l'atelier du père Noël" },
  { id: 'loutre', name: 'Loutre', emoji: '🦦', prompt: "une loutre très expressive, debout comme un humain, dans une lumière colorée de fête" },
  { id: 'ninja', name: 'Ninja', emoji: '🥷', prompt: "un ninja comique en pleine mission, dans un village enneigé la nuit" },
  { id: 'pain-epices', name: "Pain d'épices", emoji: '🍪', prompt: "un bonhomme en pain d'épices vivant décoré de glaçage, dans une cuisine chaleureuse" },
  { id: 'bonhomme-de-neige', name: 'Bonhomme de neige', emoji: '⛄', prompt: "un bonhomme de neige vivant dont les accessoires trahissent la personnalité, dans un jardin enneigé" },
  { id: 'royal', name: 'Portrait royal', emoji: '👑', prompt: "un monarque dans une peinture à l'huile du XVIIIe siècle, avec une pose beaucoup trop sérieuse" },
  { id: 'pirate', name: 'Pirate', emoji: '🏴‍☠️', prompt: "un pirate sur le pont d'un navire décoré de guirlandes de Noël" },
  { id: 'viking', name: 'Viking', emoji: '🛡️', prompt: "un viking attablé à un grand banquet d'hiver, à la lueur des torches" },
  { id: 'raton-laveur', name: 'Raton laveur', emoji: '🦝', prompt: "un raton laveur pris sur le fait dans les restants du réveillon" },
  { id: 'boule-a-neige', name: 'Boule à neige', emoji: '🔮', prompt: "un petit personnage qui vit à l'intérieur d'une boule à neige en verre, vue en gros plan" },
  { id: 'pate-a-modeler', name: 'Pâte à modeler', emoji: '🎨', prompt: "une figurine en pâte à modeler dans un décor miniature, façon film d'animation image par image" },
  { id: 'chandail-laid', name: 'Chandail laid', emoji: '🧶', prompt: "une personne fictive qui porte fièrement un chandail de Noël affreux, façon photo de famille en studio des années 90" },
];

export const SURPRISE: Theme = { id: 'surprise', name: 'Surprise', emoji: '🎲' };

export const PUBLIC_THEMES: Theme[] = [...THEMES.map(toPublicTheme), SURPRISE];

/** Le thème demandé, un thème au hasard pour « surprise », ou undefined s'il n'existe pas */
export function pickTheme(id: unknown): ThemeWithPrompt | undefined {
  if (id === SURPRISE.id) return THEMES[Math.floor(Math.random() * THEMES.length)];
  return THEMES.find((theme) => theme.id === id);
}

export function toPublicTheme({ id, name, emoji }: Theme): Theme {
  return { id, name, emoji };
}

export function buildPrompt(theme: ThemeWithPrompt, description: string): string {
  return [
    `Portrait humoristique et bienveillant: ${theme.prompt}.`,
    `Le personnage incarne cette description: « ${description} ».`,
    "Un seul personnage principal, bien visible, cadré au centre d'une image carrée. Ambiance de Noël, éclairage soigné.",
    "N'ajoute aucun texte, aucune lettre et aucun chiffre dans l'image.",
  ].join('\n');
}
