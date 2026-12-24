import { readFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import type { GenerateImage } from './openai.ts';

const SAMPLES = ['elfe', 'loutre', 'ninja'];

/** Faux portraits gratuits, pour répéter sans appeler OpenAI (SIMULATION=1) */
export function createSimulatedGenerator(delayMs: number): GenerateImage {
  let next = 0;
  return async (prompt) => {
    const sample = SAMPLES[next++ % SAMPLES.length];
    await wait(delayMs);
    if (prompt.includes('ERREUR')) throw new Error('Échec simulé');
    return readFile(new URL(`./simulation/${sample}.webp`, import.meta.url));
  };
}
