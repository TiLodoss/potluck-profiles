import express, { type NextFunction, type Request, type Response } from 'express';
import { join } from 'node:path';
import type { HostState, TurnStep } from '../shared/types.ts';
import { GameError, type Game } from './game.ts';
import { PUBLIC_THEMES } from './themes.ts';

const STEPS: TurnStep[] = ['gift', 'portrait', 'name'];

type Options = {
  publicUrl: string;
  simulation: boolean;
  /** Dossier de l'app compilée par Vite */
  clientFolder: string;
};

export function createApp(game: Game, { publicUrl, simulation, clientFolder }: Options) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));

  const isHost = (req: Request) => readToken(req) === game.party.hostToken;

  const requireHost = (req: Request, _res: Response, next: NextFunction) => {
    if (!isHost(req)) throw new GameError(403, "Ce lien n'est pas celui de l'animateur.");
    next();
  };

  const findOwnPortrait = (req: Request) => {
    const portrait = game.get(String(req.params.id));
    if (readToken(req) !== portrait.token) throw new GameError(403, "Ce portrait n'est pas le tien.");
    return portrait;
  };

  // --- Donneurs ---

  app.get('/api/themes', (_req, res) => {
    res.json(PUBLIC_THEMES);
  });

  app.post('/api/portraits', (req, res) => {
    const input = readBody(req);
    if (String(input.code ?? '').trim().toUpperCase() !== game.party.code) {
      throw new GameError(403, "Le code de la soirée n'est pas bon. Scanne à nouveau le code QR.");
    }
    const portrait = game.create(input);
    res.status(201).json({ token: portrait.token, portrait: game.forGiver(portrait) });
  });

  app.get('/api/portraits/:id', (req, res) => {
    res.json(game.forGiver(findOwnPortrait(req)));
  });

  app.post('/api/portraits/:id/reessayer', (req, res) => {
    const portrait = findOwnPortrait(req);
    game.retry(portrait, readBody(req));
    res.json(game.forGiver(portrait));
  });

  app.get('/api/portraits/:id/image', (req, res) => {
    const portrait = game.get(String(req.params.id));
    const allowed = readToken(req) === portrait.token || (isHost(req) && game.isVisibleToHost(portrait));
    if (!allowed || portrait.status !== 'ready') throw new GameError(404, "Cette image n'est pas disponible.");
    res.set('Cache-Control', 'private, max-age=86400');
    res.sendFile(game.imagePath(portrait));
  });

  // --- Écran principal ---

  const hostState = (): HostState => ({
    joinUrl: `${publicUrl}/jouer?code=${game.party.code}`,
    simulation,
    portraits: game.forHost(),
    turn: game.party.turn,
  });

  app.get('/api/soiree/evenements', requireHost, (req, res) => {
    res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
    const send = () => res.write(`data: ${JSON.stringify(hostState())}\n\n`);
    const heartbeat = setInterval(() => res.write(': ok\n\n'), 25_000);
    game.on('change', send);
    req.on('close', () => {
      clearInterval(heartbeat);
      game.off('change', send);
    });
    send();
  });

  app.post('/api/soiree/tour', requireHost, (req, res) => {
    const { id, step } = readBody(req);
    if (id === null) {
      game.setTurn(null);
    } else {
      const validStep = STEPS.find((candidate) => candidate === step);
      if (typeof id !== 'string' || !validStep) throw new GameError(400, 'Étape inconnue.');
      game.setTurn({ id, step: validStep });
    }
    res.sendStatus(204);
  });

  app.delete('/api/soiree/portraits/:id', requireHost, (req, res) => {
    game.remove(String(req.params.id));
    res.sendStatus(204);
  });

  app.use('/api', () => {
    throw new GameError(404, 'Adresse inconnue.');
  });

  // --- App compilée ---

  app.use(express.static(clientFolder));
  app.get(/.*/, (_req, res) => {
    res.sendFile(join(clientFolder, 'index.html'));
  });

  app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(error);
    if (error instanceof GameError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    const status = (error as { status?: number }).status ?? 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ error: 'Quelque chose a mal tourné. Réessaie.' });
  });

  return app;
}

/** Les images et les événements ne permettent pas d'en-tête, d'où le jeton dans l'adresse */
function readToken(req: Request): string {
  return req.get('X-Jeton') ?? String(req.query.jeton ?? '');
}

function readBody(req: Request): Record<string, unknown> {
  return typeof req.body === 'object' && req.body !== null ? req.body : {};
}
