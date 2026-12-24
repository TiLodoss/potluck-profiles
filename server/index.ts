import { resolve } from 'node:path';
import { createApp } from './app.ts';
import { Game } from './game.ts';
import { createImageGenerator } from './openai.ts';
import { createSimulatedGenerator } from './simulation.ts';

const root = resolve(import.meta.dirname, '..');
const port = Number(process.env.PORT ?? 5173);
const localUrl = `http://localhost:${port}`;
const publicUrl = (process.env.PUBLIC_URL || localUrl).replace(/\/+$/, '');
const simulation = process.env.SIMULATION === '1';
const apiKey = process.env.OPENAI_API_KEY ?? '';

if (!simulation && !apiKey) {
  console.error('Il manque OPENAI_API_KEY dans le fichier .env (ou SIMULATION=1 pour de faux portraits).');
  process.exit(1);
}

// Les faux portraits ont leur propre dossier, pour ne pas se mêler à la vraie soirée
const folder = resolve(root, 'portraits', simulation ? 'simulation' : '');
if (!/^https?:\/\/[^/]+$/.test(publicUrl)) {
  console.error('PUBLIC_URL doit ressembler à https://ma-machine.mon-reseau.ts.net dans le fichier .env.');
  process.exit(1);
}

const generateImage = simulation
  ? createSimulatedGenerator(Number(process.env.SIMULATION_DELAY_MS ?? 5000))
  : createImageGenerator(apiKey);
const game = new Game(process.env.PORTRAITS_DIR ?? folder, generateImage);

const server = createApp(game, { publicUrl, simulation, clientFolder: resolve(root, 'dist') }).listen(port, (error) => {
  if (error) throw error;
  console.log(`
Le Miroir aux Mots est prêt${simulation ? ' (SIMULATION: faux portraits)' : ''}
  Écran principal : ${localUrl}/ecran?jeton=${game.party.hostToken}
  Téléphones      : ${publicUrl}/jouer?code=${game.party.code}
`);
  if (publicUrl === localUrl) {
    console.log("PUBLIC_URL n'est pas défini dans .env: les téléphones ne pourront pas se connecter.\n");
  }
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.closeAllConnections();
    server.close(() => process.exit(0));
  });
}
