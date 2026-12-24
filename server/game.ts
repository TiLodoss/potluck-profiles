import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { GiverPortrait, HostPortrait, PortraitStatus, TurnStep } from '../shared/types.ts';
import { getErrorMessage, type GenerateImage } from './openai.ts';
import { buildPrompt, pickTheme, THEMES, toPublicTheme } from './themes.ts';

const MAX_PORTRAITS = 20;
const MAX_CONCURRENT = 3;
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

type Portrait = {
  id: string;
  token: string;
  giver: string;
  recipient: string;
  description: string;
  themeId: string;
  status: PortraitStatus;
  error?: string;
  revealed: boolean;
  removed: boolean;
  createdAt: string;
};

type Party = {
  code: string;
  hostToken: string;
  turn: { id: string; step: TurnStep } | null;
};

/** Erreur dont le message peut être montré à l'utilisateur */
export class GameError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export class Game extends EventEmitter<{ change: [] }> {
  readonly party: Party;
  private readonly portraits = new Map<string, Portrait>();
  private readonly queue: Portrait[] = [];
  private running = 0;
  private readonly folder: string;
  private readonly generateImage: GenerateImage;

  constructor(folder: string, generateImage: GenerateImage) {
    super();
    this.setMaxListeners(0);
    this.folder = folder;
    this.generateImage = generateImage;
    mkdirSync(folder, { recursive: true });

    const files = readdirSync(folder).filter((file) => file.endsWith('.json'));
    this.party = files.includes('soiree.json')
      ? this.read<Party>('soiree.json')
      : { code: createCode(), hostToken: randomBytes(16).toString('hex'), turn: null };
    this.saveParty();

    const saved = files.filter((file) => file !== 'soiree.json').map((file) => this.read<Portrait>(file));
    for (const portrait of saved.sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
      this.portraits.set(portrait.id, portrait);
      if (portrait.status === 'generating') {
        this.update(portrait, { status: 'failed', error: 'La génération a été interrompue. Réessaie.' });
      }
    }
  }

  create(input: Record<string, unknown>): Portrait {
    const giver = readText(input.giver, 40, 'Écris ton prénom');
    const recipient = readText(input.recipient, 40, 'Écris le prénom de la personne pigée');
    const { theme, description } = readRequest(input, recipient);
    // Même formulaire renvoyé, par exemple après une réponse perdue: un seul portrait
    const duplicate = this.active().find((portrait) =>
      portrait.giver === giver && portrait.recipient === recipient && portrait.description === description);
    if (duplicate) return duplicate;
    if (this.active().length >= MAX_PORTRAITS) {
      throw new GameError(409, "Le nombre maximum de portraits est atteint. Préviens l'animateur.");
    }

    const portrait: Portrait = {
      id: randomUUID(),
      token: randomBytes(16).toString('hex'),
      giver,
      recipient,
      description,
      themeId: theme.id,
      status: 'generating',
      revealed: false,
      removed: false,
      createdAt: new Date().toISOString(),
    };
    this.portraits.set(portrait.id, portrait);
    this.enqueue(portrait);
    return portrait;
  }

  /** Relance une génération échouée. Le donneur peut en profiter pour reformuler. */
  retry(portrait: Portrait, input: Record<string, unknown>): void {
    if (portrait.status !== 'failed') throw new GameError(409, 'Ce portrait est déjà lancé.');
    const { theme, description } = readRequest(input, portrait.recipient);
    portrait.themeId = theme.id;
    portrait.description = description;
    this.enqueue(portrait);
  }

  get(id: string): Portrait {
    const portrait = this.portraits.get(id);
    if (!portrait || portrait.removed) throw new GameError(404, "Ce portrait n'existe plus.");
    return portrait;
  }

  imagePath(portrait: Portrait): string {
    return join(this.folder, `${portrait.id}.webp`);
  }

  /** L'écran principal ne voit rien d'un portrait avant que le paquet soit ouvert */
  isVisibleToHost(portrait: Portrait): boolean {
    const { turn } = this.party;
    return portrait.revealed || (turn?.id === portrait.id && turn.step !== 'gift');
  }

  setTurn(turn: Party['turn']): void {
    if (turn) {
      const portrait = this.get(turn.id);
      if (portrait.status !== 'ready') throw new GameError(409, "Ce portrait n'est pas prêt.");
      if (turn.step === 'name' && !portrait.revealed) this.update(portrait, { revealed: true });
    }
    this.party.turn = turn;
    this.saveParty();
    this.emit('change');
  }

  /** Retire un portrait de la partie. Ses fichiers restent dans le dossier. */
  remove(id: string): void {
    this.update(this.get(id), { removed: true });
    if (this.party.turn?.id === id) this.setTurn(null);
  }

  forGiver(portrait: Portrait): GiverPortrait {
    const { id, giver, recipient, description, status, error } = portrait;
    return { id, giver, recipient, description, status, error, theme: findTheme(portrait) };
  }

  forHost(): HostPortrait[] {
    return this.active().map((portrait) => {
      const { id, giver, status, error, revealed } = portrait;
      return {
        id, giver, status, error, revealed,
        ...(this.isVisibleToHost(portrait) && { theme: findTheme(portrait), description: portrait.description }),
        ...(revealed && { recipient: portrait.recipient }),
      };
    });
  }

  private active(): Portrait[] {
    return [...this.portraits.values()].filter((portrait) => !portrait.removed);
  }

  private enqueue(portrait: Portrait): void {
    this.update(portrait, { status: 'generating', error: undefined });
    this.queue.push(portrait);
    this.runNext();
  }

  private runNext(): void {
    if (this.running >= MAX_CONCURRENT) return;
    const portrait = this.queue.shift();
    if (!portrait) return;
    this.running++;
    void this.generate(portrait).finally(() => {
      this.running--;
      this.runNext();
    });
  }

  private async generate(portrait: Portrait): Promise<void> {
    if (portrait.removed) return;
    try {
      const theme = THEMES.find((candidate) => candidate.id === portrait.themeId)!;
      const image = await this.generateImage(buildPrompt(theme, portrait.description));
      writeFileSync(this.imagePath(portrait), image);
      this.update(portrait, { status: 'ready' });
    } catch (error) {
      console.error('Génération échouée:', error instanceof Error ? error.message : error);
      this.update(portrait, { status: 'failed', error: getErrorMessage(error) });
    }
  }

  private update(portrait: Portrait, changes: Partial<Portrait>): void {
    Object.assign(portrait, changes);
    this.write(`${portrait.id}.json`, portrait);
    this.emit('change');
  }

  private saveParty(): void {
    this.write('soiree.json', this.party);
  }

  private read<T>(file: string): T {
    return JSON.parse(readFileSync(join(this.folder, file), 'utf8')) as T;
  }

  // Écrit à côté puis renomme, pour ne jamais laisser un fichier à moitié écrit
  private write(file: string, content: unknown): void {
    const path = join(this.folder, file);
    try {
      writeFileSync(`${path}.tmp`, JSON.stringify(content, null, 2));
      renameSync(`${path}.tmp`, path);
    } catch (error) {
      // La partie continue en mémoire plutôt que de s'arrêter en pleine fête
      console.error('Sauvegarde impossible:', error);
    }
  }
}

function createCode(): string {
  return Array.from({ length: 6 }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join('');
}

function findTheme(portrait: Portrait) {
  return toPublicTheme(THEMES.find((theme) => theme.id === portrait.themeId) ?? THEMES[0]);
}

function readText(value: unknown, maxLength: number, message: string): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) throw new GameError(400, `${message}.`);
  if (text.length > maxLength) throw new GameError(400, `C'est trop long (${maxLength} caractères maximum).`);
  return text;
}

function readRequest(input: Record<string, unknown>, recipient: string) {
  const description = readText(input.description, 500, 'Décris la personne');
  const theme = pickTheme(input.theme);
  if (!theme) throw new GameError(400, 'Choisis un thème.');
  if (containsName(description, recipient)) {
    throw new GameError(400, `Oups, tu as écrit « ${recipient} » dans la description ! Remplace son nom pour garder le secret.`);
  }
  return { theme, description };
}

export function containsName(text: string, name: string): boolean {
  const words = simplify(name);
  return words.trim() !== '' && simplify(text).includes(words);
}

/** « Marc-André » et « marc andre » deviennent tous deux « marc andre », entourés d'espaces */
function simplify(text: string): string {
  const words = text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu);
  return ` ${(words ?? []).join(' ')} `;
}
