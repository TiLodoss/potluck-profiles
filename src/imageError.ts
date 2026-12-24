import OpenAI from 'openai';

// Codes renvoyés avec un 429: https://developers.openai.com/api/docs/guides/error-codes
const SPENDING_LIMIT_CODES = [
  "organization_spend_limit_exceeded",
  "project_spend_limit_exceeded",
  "api_key_spend_limit_exceeded",
  "organization_usage_limit_exceeded",
];

export function getErrorMessage(error: unknown): string {
  if (error instanceof OpenAI.APIConnectionTimeoutError) {
    return "La génération a pris trop de temps. Réessaie dans un instant.";
  }
  if (error instanceof OpenAI.APIConnectionError) {
    return "Impossible de joindre OpenAI. Vérifie ta connexion internet.";
  }
  if (error instanceof OpenAI.APIError) {
    if (error.code === "moderation_blocked" || error.code === "content_policy_violation") {
      return "OpenAI a refusé cette description. Essaie de la reformuler.";
    }
    if (error.code && SPENDING_LIMIT_CODES.includes(error.code)) {
      return "La limite de dépenses OpenAI est atteinte. Augmente-la dans les paramètres de ton compte OpenAI.";
    }
    if (error.code === "billing_not_active") {
      return "La facturation du compte OpenAI n'est pas active. Vérifie-la dans les paramètres de ton compte OpenAI.";
    }
    // Le type "insufficient_quota" couvre aussi les limites de dépenses, donc on le vérifie en dernier
    if (error.code === "credit_balance_exhausted" || error.code === "insufficient_quota" || error.type === "insufficient_quota") {
      return "Crédits OpenAI épuisés ou insuffisants. Ajoute des crédits à ton compte OpenAI pour continuer.";
    }
    switch (error.status) {
      case 401:
        return "La clé OpenAI est invalide. Vérifie VITE_OPENAPI_KEY dans le fichier .env.";
      case 403:
        return "Ce compte OpenAI n'a pas accès au modèle d'image. L'organisation doit peut-être être vérifiée.";
      case 429:
        return "Trop de demandes en peu de temps. Attends un peu avant de réessayer.";
    }
    if (error.status && error.status >= 500) {
      return "OpenAI a un problème en ce moment. Réessaie dans un instant.";
    }
  }
  return "La génération a échoué. Réessaie dans un instant.";
}
