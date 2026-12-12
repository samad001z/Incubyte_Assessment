import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

const fetchMock = vi.fn<typeof fetch>();

function lastRequest() {
  const [url, init] = fetchMock.mock.lastCall!;
  return { url, method: init?.method, body: init?.body, headers: new Headers(init?.headers) };
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  localStorage.clear();
});

describe('api', () => {
  it('should request the path under /api and return the parsed JSON', async () => {
    fetchMock.mockResolvedValue(Response.json([{ id: 1, name: 'Jazz Night' }]));

    await expect(api('/events')).resolves.toEqual([{ id: 1, name: 'Jazz Night' }]);
    expect(lastRequest().url).toBe('/api/events');
  });

  it('should attach the stored token as a Bearer token', async () => {
    localStorage.setItem('token', 'abc.def.ghi');
    fetchMock.mockResolvedValue(Response.json([]));

    await api('/events');

    expect(lastRequest().headers.get('Authorization')).toBe('Bearer abc.def.ghi');
  });

  it('should not send an Authorization header when logged out', async () => {
    fetchMock.mockResolvedValue(Response.json({ token: 'new' }));

    await api('/auth/login');

    expect(lastRequest().headers.has('Authorization')).toBe(false);
  });

  it("should throw the backend's error message when a request fails", async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'Not enough seats available' }, { status: 400 }));

    await expect(api('/events/1/book')).rejects.toThrow('Not enough seats available');
  });

  it('should throw a readable message when a failed response is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 502 }));

    await expect(api('/events')).rejects.toThrow('Something went wrong. Please try again.');
  });

  it('should send the body as JSON with the given method', async () => {
    fetchMock.mockResolvedValue(Response.json({ id: 7 }, { status: 201 }));

    await api('/events/1/book', { method: 'POST', body: { tickets: 2 } });

    const request = lastRequest();
    expect(request.method).toBe('POST');
    expect(request.headers.get('Content-Type')).toBe('application/json');
    expect(request.body).toBe('{"tickets":2}');
  });

  it('should resolve without a value for a 204 response', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(api('/events/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('should end the session when the API rejects the token, but not on other errors', async () => {
    localStorage.setItem('token', 'abc.def.ghi');

    fetchMock.mockResolvedValue(Response.json({ error: 'Admin access required' }, { status: 403 }));
    await expect(api('/events/1')).rejects.toThrow('Admin access required');
    expect(localStorage.getItem('token')).toBe('abc.def.ghi');

    fetchMock.mockResolvedValue(Response.json({ error: 'Invalid authentication token' }, { status: 401 }));
    await expect(api('/events')).rejects.toThrow('Invalid authentication token');
    expect(localStorage.getItem('token')).toBeNull();
  });
});
