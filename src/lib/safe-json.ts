/**
 * Parse fetch Response JSON without throwing; returns null on empty body or invalid JSON.
 */
export async function parseJsonResponse<T = unknown>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}
