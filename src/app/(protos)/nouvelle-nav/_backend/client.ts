import { handle, HttpError } from "./server";

/*
 * Client HTTP du proto : même forme qu'un vrai appel réseau (asynchrone, latence, erreurs possibles).
 * Réglages et journal visibles dans le panneau de démo. Pour un vrai backend : remplacer `request` par un fetch.
 */

export type BackendSettings = {
  latency: number; // ms
  errorRate: number; // 0 → 1 : part des écritures qui échouent (erreur 500 simulée)
};

export type ApiLogEntry = {
  id: number;
  at: string;
  method: string;
  path: string;
  status: number;
  ms: number;
  message?: string;
};

const SETTINGS_KEY = "abby-nouvelle-nav:backend-settings";
export const DEFAULT_SETTINGS: BackendSettings = { latency: 350, errorRate: 0 };

export function loadSettings(): BackendSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    /* rien */
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(s: BackendSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* rien */
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public data?: Record<string, unknown>,
  ) {
    super(message);
  }
}

let logId = 0;

export async function request<T>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  body: Record<string, unknown> | undefined,
  settings: BackendSettings,
  onLog: (e: ApiLogEntry) => void,
): Promise<T> {
  const started = performance.now();
  // Latence variable (± 40 %), comme un vrai réseau.
  const jitter = settings.latency * (0.6 + Math.random() * 0.8);
  await new Promise((r) => setTimeout(r, jitter));
  const log = (status: number, message?: string) =>
    onLog({
      id: ++logId,
      at: new Date().toISOString(),
      method,
      path,
      status,
      ms: Math.round(performance.now() - started),
      message,
    });
  try {
    // Les pages (/demo, /webhooks) restent fiables : seules les actions de l'utilisateur échouent au hasard.
    const userAction = method !== "GET" && !path.startsWith("/demo") && !path.startsWith("/webhooks") && !path.startsWith("/jobs");
    if (userAction && Math.random() < settings.errorRate) {
      throw new HttpError(500, "Le serveur ne répond pas. Réessayez dans un instant.");
    }
    const data = handle(method, path, body) as T;
    log(method === "POST" ? 201 : 200);
    return data;
  } catch (e) {
    if (e instanceof HttpError) {
      log(e.status, e.message);
      throw new ApiError(e.status, e.message, e.code, e.data);
    }
    log(500, String(e));
    throw new ApiError(500, "Erreur inattendue");
  }
}
