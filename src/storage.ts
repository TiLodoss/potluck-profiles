// Certains navigateurs bloquent localStorage en navigation privée: on continue sans.

export function load<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

export function save(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sans sauvegarde, la page fonctionne jusqu'à sa prochaine recharge
  }
}
