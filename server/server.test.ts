import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import OpenAI from 'openai';
import type { GiverPortrait, HostState } from '../shared/types.ts';
import { createApp } from './app.ts';
import { containsName, Game } from './game.ts';
import { getErrorMessage, waitOutRateLimit, type GenerateImage } from './openai.ts';

let folder: string;
let closers: (() => void)[];

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'miroir-'));
  closers = [];
});
afterEach(() => {
  closers.forEach((close) => close());
  rmSync(folder, { recursive: true });
});

async function start(generateImage: GenerateImage = async () => Buffer.from('image')) {
  const game = new Game(folder, generateImage);
  const app = createApp(game, { publicUrl: 'https://fete.test', simulation: false, clientFolder: folder });
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const stop = () => { server.closeAllConnections(); server.close(); };
  closers.push(stop);
  const url = `http://localhost:${(server.address() as AddressInfo).port}`;

  const call = async (method: string, path: string, token = '', body?: unknown) => {
    const response = await fetch(url + path, {
      method,
      headers: { 'X-Jeton': token, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    return { status: response.status, text, json: text.startsWith('{') || text.startsWith('[') ? JSON.parse(text) : null };
  };
  const send = (changes = {}) => call('POST', '/api/portraits', '', {
    code: game.party.code, giver: 'Marie', recipient: 'Luc', theme: 'elfe', description: 'Chante faux sous la douche', ...changes,
  });
  const setTurn = (id: string | null, step?: string) => call('POST', '/api/soiree/tour', game.party.hostToken, { id, step });
  /** Premier état envoyé à l'écran principal */
  const hostState = async () => {
    const abort = new AbortController();
    const response = await fetch(`${url}/api/soiree/evenements?jeton=${game.party.hostToken}`, { signal: abort.signal });
    const { value } = await response.body!.getReader().read();
    abort.abort();
    const text = new TextDecoder().decode(value);
    return { text, state: JSON.parse(text.replace(/^data: /, '')) as HostState };
  };
  return { game, call, send, setTurn, hostState, stop };
}

async function waitFor(check: () => boolean) {
  for (let i = 0; i < 200 && !check(); i++) await wait(5);
  assert.ok(check(), 'condition jamais atteinte');
}

test('un donneur crée son portrait et le voit, les autres non', async () => {
  const { call, send, game } = await start();
  const { status, json } = await send();
  assert.equal(status, 201);
  const { token, portrait } = json as { token: string; portrait: GiverPortrait };
  await waitFor(() => game.get(portrait.id).status === 'ready');

  assert.equal((await call('GET', `/api/portraits/${portrait.id}`, token)).json.status, 'ready');
  assert.equal((await call('GET', `/api/portraits/${portrait.id}/image`, token)).text, 'image');
  assert.equal((await call('GET', `/api/portraits/${portrait.id}`, 'autre')).status, 403);
  assert.equal((await call('GET', `/api/portraits/${portrait.id}/image`, 'autre')).status, 404);
});

test('le formulaire est vérifié', async () => {
  let calls = 0;
  const { send } = await start(async () => { calls++; return Buffer.from('x'); });
  assert.equal((await send({ code: 'MAUVAIS' })).status, 403);
  assert.equal((await send({ code: undefined })).status, 403);
  assert.equal((await send({ giver: ' ' })).status, 400);
  assert.equal((await send({ description: 'a'.repeat(501) })).status, 400);
  assert.equal((await send({ theme: 'inconnu' })).status, 400);
  assert.match((await send({ description: 'Mon ami luc chante' })).json.error, /garder le secret/);
  assert.equal(calls, 0);
  assert.equal((await send({ theme: 'surprise' })).status, 201);
});

test('le nom est repéré seulement comme mot entier', () => {
  assert.ok(containsName('Sacré Zoé!', 'Zoé'));
  assert.ok(!containsName('Une luciole', 'Luc'));
  assert.ok(containsName('J.-P. (bis) rit', 'J.-P. (bis)'));
  assert.ok(containsName('zoe danse', 'Zoé'));
  assert.ok(containsName('Ce marc andré!', 'Marc-André'));
  assert.ok(!containsName('Chante faux', '🎅'));
});

test("le nom n'est jamais envoyé au générateur", async () => {
  const prompts: string[] = [];
  const { send } = await start(async (prompt) => { prompts.push(prompt); return Buffer.from('x'); });
  await send({ recipient: 'Bérengère', giver: 'Théophile' });
  assert.equal(prompts.length, 1);
  assert.doesNotMatch(prompts[0], /Bérengère|Théophile/);
  assert.match(prompts[0], /Chante faux sous la douche/);
});

test("l'écran principal reçoit les secrets une étape à la fois", async () => {
  const { call, send, setTurn, hostState, game } = await start();
  const { id } = (await send()).json.portrait;
  const image = () => call('GET', `/api/portraits/${id}/image`, game.party.hostToken);
  await waitFor(() => game.get(id).status === 'ready');

  for (const step of [undefined, 'gift']) {
    if (step) assert.equal((await setTurn(id, step)).status, 204);
    assert.doesNotMatch((await hostState()).text, /Luc|douche|Elfe/);
    assert.equal((await image()).status, 404);
  }
  await setTurn(id, 'portrait');
  assert.doesNotMatch((await hostState()).text, /Luc/);
  assert.equal((await hostState()).state.portraits[0].description, 'Chante faux sous la douche');
  assert.equal((await image()).status, 200);

  await setTurn(id, 'name');
  assert.equal((await hostState()).state.portraits[0].recipient, 'Luc');
  await setTurn(null);
  const { state } = await hostState();
  assert.equal(state.turn, null);
  assert.equal(state.portraits[0].revealed, true);
  assert.equal(state.joinUrl, `https://fete.test/jouer?code=${game.party.code}`);
});

test("les commandes de l'animateur exigent son jeton", async () => {
  const { call, send } = await start();
  const { portrait, token } = (await send()).json;
  assert.equal((await call('POST', '/api/soiree/tour', token, { id: portrait.id, step: 'name' })).status, 403);
  assert.equal((await call('DELETE', `/api/soiree/portraits/${portrait.id}`, '')).status, 403);
  assert.equal((await call('GET', '/api/soiree/evenements')).status, 403);
});

test('une génération échouée peut être relancée, une réussie non', async () => {
  let fail = true;
  const { call, send, setTurn, game } = await start(async () => {
    if (fail) throw new Error('panne');
    return Buffer.from('x');
  });
  const { portrait, token } = (await send()).json;
  const retry = () => call('POST', `/api/portraits/${portrait.id}/reessayer`, token, { theme: 'ninja', description: 'Autre texte' });
  await waitFor(() => game.get(portrait.id).status === 'failed');
  assert.equal((await setTurn(portrait.id, 'gift')).status, 409);

  fail = false;
  assert.equal((await retry()).status, 200);
  await waitFor(() => game.get(portrait.id).status === 'ready');
  assert.equal(game.get(portrait.id).description, 'Autre texte');
  assert.equal((await retry()).status, 409);
});

test('au plus 3 générations en même temps, et 20 portraits', async () => {
  let running = 0;
  let max = 0;
  const { send, game } = await start(async () => {
    max = Math.max(max, ++running);
    await wait(5);
    running--;
    return Buffer.from('x');
  });
  for (let i = 0; i < 20; i++) assert.equal((await send({ giver: `Donneur ${i}` })).status, 201);
  assert.equal((await send()).status, 409);
  const allReady = () => game.forHost().every((portrait) => portrait.status === 'ready');
  await waitFor(allReady);
  assert.ok(max <= 3 && max >= 1);

  game.remove(game.forHost()[0].id);
  assert.equal((await send()).status, 201);
  await waitFor(allReady);
});

test('tout est retrouvé après un redémarrage', async () => {
  let calls = 0;
  const generate: GenerateImage = async () => {
    if (++calls === 2) return new Promise(() => {});
    return Buffer.from('x');
  };
  const before = await start(generate);
  const first = (await before.send()).json.portrait.id;
  await waitFor(() => before.game.get(first).status === 'ready');
  await before.setTurn(first, 'portrait');
  const second = (await before.send({ giver: 'Paul' })).json.portrait.id;
  before.stop();

  const after = await start();
  assert.deepEqual(after.game.party, before.game.party);
  assert.equal(after.game.get(first).status, 'ready');
  assert.equal(after.game.get(second).status, 'failed');
  assert.match(after.game.get(second).error!, /interrompue/);
});

test('un portrait retiré quitte la partie mais reste sur le disque', async () => {
  const { call, send, setTurn, game } = await start();
  const { portrait, token } = (await send()).json;
  await waitFor(() => game.get(portrait.id).status === 'ready');
  await setTurn(portrait.id, 'portrait');
  assert.equal((await call('DELETE', `/api/soiree/portraits/${portrait.id}`, game.party.hostToken)).status, 204);
  assert.equal(game.party.turn, null);
  assert.equal((await call('GET', `/api/portraits/${portrait.id}`, token)).status, 404);
  assert.ok(readdirSync(folder).includes(`${portrait.id}.webp`));
});

test('le même formulaire envoyé deux fois ne crée qu\'un portrait', async () => {
  let calls = 0;
  const { send, game } = await start(async () => { calls++; return Buffer.from('x'); });
  const first = (await send()).json;
  assert.deepEqual((await send()).json.token, first.token);
  await waitFor(() => game.get(first.portrait.id).status === 'ready');
  assert.equal(calls, 1);
});

test('la partie continue si le dossier disparaît', async () => {
  const { send, game } = await start();
  rmSync(folder, { recursive: true });
  const { portrait } = (await send()).json;
  await waitFor(() => game.get(portrait.id).status === 'failed');
  mkdirSync(folder);
});

test('seules les limites de rythme sont relancées', async () => {
  const run = async (code: string, failures: number) => {
    let calls = 0;
    const result = await waitOutRateLimit(async () => {
      if (++calls <= failures) throw OpenAI.APIError.generate(429, { error: { code } }, undefined, new Headers());
      return 'ok';
    }, 1).catch(() => 'échec');
    return { result, calls };
  };
  assert.deepEqual(await run('rate_limit_exceeded', 2), { result: 'ok', calls: 3 });
  assert.deepEqual(await run('rate_limit_exceeded', 99), { result: 'échec', calls: 8 });
  assert.deepEqual(await run('credit_balance_exhausted', 1), { result: 'échec', calls: 1 });
});

test("les erreurs d'OpenAI ont un message clair", () => {
  const message = (status: number, code: string | null, type = 't') =>
    getErrorMessage(OpenAI.APIError.generate(status, { error: { code, type, message: 'x' } }, undefined, new Headers()));
  assert.match(message(429, 'credit_balance_exhausted', 'insufficient_quota'), /Crédits/);
  assert.match(message(429, null, 'insufficient_quota'), /Crédits/);
  assert.match(message(429, 'project_spend_limit_exceeded', 'insufficient_quota'), /limite de dépenses/);
  assert.match(message(429, 'billing_not_active'), /facturation/);
  assert.match(message(429, 'rate_limit_exceeded'), /Trop de demandes/);
  assert.match(message(400, 'moderation_blocked'), /reformuler/);
  assert.match(message(401, 'invalid_api_key'), /clé OpenAI/);
  assert.match(message(403, null), /accès au modèle/);
  assert.match(message(500, null), /OpenAI a un problème/);
  assert.match(getErrorMessage(new OpenAI.APIConnectionTimeoutError()), /trop de temps/);
  assert.match(getErrorMessage(new OpenAI.APIConnectionError({})), /Impossible de joindre/);
  assert.match(getErrorMessage(new Error('x')), /a échoué/);
});
