const STORAGE_KEY = 'luna_gemini_api_key';

let inMemoryKey: string | null = null;

export function setGeminiApiKey(key: string, persistInBrowser = false): void {
  const trimmed = key.trim();
  inMemoryKey = trimmed || null;
  if (persistInBrowser && trimmed) {
    try {
      localStorage.setItem(STORAGE_KEY, trimmed);
    } catch {
      /* ignore */
    }
  } else {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
}

export function getGeminiApiKey(): string | null {
  if (inMemoryKey) return inMemoryKey;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) inMemoryKey = stored;
    return stored;
  } catch {
    return null;
  }
}

export function clearGeminiApiKey(): void {
  inMemoryKey = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
