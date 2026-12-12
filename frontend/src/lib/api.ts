import { endSession } from './session';

export async function api<T>(
  path: string,
  { method, body }: { method?: string; body?: unknown } = {},
): Promise<T> {
  const token = localStorage.getItem('token');
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    if (response.status === 401) endSession();
    const failure = await response.json().catch(() => null);
    throw new Error(failure?.error ?? 'Something went wrong. Please try again.');
  }
  return response.status === 204 ? (undefined as T) : response.json();
}
