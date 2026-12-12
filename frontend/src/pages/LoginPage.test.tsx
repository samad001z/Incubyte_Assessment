import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from './LoginPage';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  localStorage.clear();
});

async function submitLogin() {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<h1>Home</h1>} />
      </Routes>
    </MemoryRouter>,
  );
  await user.type(screen.getByLabelText('Email'), 'asha@example.com');
  await user.type(screen.getByLabelText('Password'), 'front-row-7');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
}

describe('LoginPage', () => {
  it('should show the API error when login fails', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'Invalid credentials' }, { status: 401 }));

    await submitLogin();

    expect((await screen.findByRole('alert')).textContent).toBe('Invalid credentials');
  });

  it('should send the credentials, store the token and go to the home page', async () => {
    fetchMock.mockResolvedValue(Response.json({ token: 'abc.def.ghi' }));

    await submitLogin();

    await screen.findByRole('heading', { name: 'Home' });
    expect(localStorage.getItem('token')).toBe('abc.def.ghi');
    const [url, init] = fetchMock.mock.lastCall!;
    expect(url).toBe('/api/auth/login');
    expect(init?.body).toBe('{"email":"asha@example.com","password":"front-row-7"}');
  });
});
