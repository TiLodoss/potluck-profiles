/** Erreur du serveur, avec un message à montrer tel quel. status vaut 0 sans connexion. */
export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function callApi<T>(method: string, path: string, { token, body }: { token?: string; body?: unknown } = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(token && { 'X-Jeton': token }),
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError(0, 'Connexion perdue. Vérifie ton réseau et réessaie.');
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new ApiError(response.status, data?.error ?? "Le serveur ne répond pas. Réessaie dans un instant.");
  }
  return data as T;
}

export function imageUrl(id: string, token: string): string {
  return `/api/portraits/${id}/image?jeton=${token}`;
}

export function getMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Quelque chose a mal tourné. Réessaie.';
}
