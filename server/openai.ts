import OpenAI from 'openai';
import { setTimeout as wait } from 'node:timers/promises';

const MODEL = 'gpt-image-2.6-sunburst';
// Une image complexe peut prendre jusqu'à 2 minutes
const TIMEOUT_MS = 3 * 60 * 1000;
// Quand tout le monde envoie en même temps, OpenAI peut limiter le nombre d'images par minute
const RATE_LIMIT_CODES = ['rate_limit_exceeded', 'slow_down'];
const RATE_LIMIT_WAIT_MS = 15_000;
const RATE_LIMIT_ATTEMPTS = 8;

// Codes renvoyés avec un 429: https://developers.openai.com/api/docs/guides/error-codes
const SPENDING_LIMIT_CODES = [
  'organization_spend_limit_exceeded',
  'project_spend_limit_exceeded',
  'api_key_spend_limit_exceeded',
  'organization_usage_limit_exceeded',
];

export type GenerateImage = (prompt: string) => Promise<Buffer>;

export function createImageGenerator(apiKey: string): GenerateImage {
  // Pas de relance automatique: chaque génération est facturée
  const openai = new OpenAI({ apiKey, timeout: TIMEOUT_MS, maxRetries: 0 });

  return async (prompt) => {
    const image = await waitOutRateLimit(() => openai.images.generate({
      model: MODEL,
      prompt,
      size: '1024x1024',
      quality: 'medium',
      output_format: 'webp',
      output_compression: 85,
    }));
    if (image.usage) {
      console.log(`Image générée (${image.usage.output_tokens} jetons en sortie)`);
    }
    const base64 = image.data?.[0]?.b64_json;
    if (!base64) throw new Error("Réponse d'OpenAI sans image");
    return Buffer.from(base64, 'base64');
  };
}

/** Relance seulement les demandes refusées pour cause de rythme: elles ne sont pas facturées */
export async function waitOutRateLimit<T>(request: () => Promise<T>, delayMs = RATE_LIMIT_WAIT_MS): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await request();
    } catch (error) {
      const limited = error instanceof OpenAI.APIError && error.status === 429 && RATE_LIMIT_CODES.includes(error.code ?? '');
      if (!limited || attempt >= RATE_LIMIT_ATTEMPTS) throw error;
      console.log(`OpenAI limite le rythme, nouvel essai dans ${delayMs / 1000} s`);
      await wait(delayMs);
    }
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof OpenAI.APIConnectionTimeoutError) {
    return 'La génération a pris trop de temps. Réessaie dans un instant.';
  }
  if (error instanceof OpenAI.APIConnectionError) {
    return "Impossible de joindre OpenAI. L'ordinateur est-il connecté à internet ?";
  }
  if (error instanceof OpenAI.APIError) {
    if (error.code === 'moderation_blocked' || error.code === 'content_policy_violation') {
      return 'OpenAI a refusé cette description. Essaie de la reformuler.';
    }
    if (error.code && SPENDING_LIMIT_CODES.includes(error.code)) {
      return "La limite de dépenses OpenAI est atteinte. Préviens l'animateur.";
    }
    if (error.code === 'billing_not_active') {
      return "La facturation du compte OpenAI n'est pas active. Préviens l'animateur.";
    }
    // Le type "insufficient_quota" couvre aussi les limites de dépenses, donc on le vérifie en dernier
    if (error.code === 'credit_balance_exhausted' || error.code === 'insufficient_quota' || error.type === 'insufficient_quota') {
      return "Crédits OpenAI épuisés ou insuffisants. Préviens l'animateur.";
    }
    switch (error.status) {
      case 401:
        return "La clé OpenAI est invalide. Préviens l'animateur.";
      case 403:
        return "Ce compte OpenAI n'a pas accès au modèle d'image. Préviens l'animateur.";
      case 429:
        return 'Trop de demandes en peu de temps. Attends un peu avant de réessayer.';
    }
    if (error.status && error.status >= 500) {
      return 'OpenAI a un problème en ce moment. Réessaie dans un instant.';
    }
  }
  return 'La génération a échoué. Réessaie dans un instant.';
}
