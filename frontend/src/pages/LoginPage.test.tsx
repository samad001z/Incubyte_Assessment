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
        <Route path="/admin" element={<h1>Admin page</h1>} />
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
    fetchMock.mockResolvedValueOnce(Response.json({ token: 'abc.def.ghi' }));
    fetchMock.mockResolvedValueOnce(Response.json({ name: 'Asha Menon', role: 'USER' }));

    await submitLogin();

    await screen.findByRole('heading', { name: 'Home' });
    expect(localStorage.getItem('token')).toBe('abc.def.ghi');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/auth/login');
    expect(init?.body).toBe('{"email":"asha@example.com","password":"front-row-7"}');
  });

  it('should disable the button while logging in and enable it again after an error', async () => {
    let respond!: (response: Response) => void;
    fetchMock.mockReturnValue(new Promise((resolve) => (respond = resolve)));

    await submitLogin();

    const button = screen.getByRole<HTMLButtonElement>('button');
    expect(button.disabled).toBe(true);

    respond(Response.json({ error: 'Invalid credentials' }, { status: 401 }));
    await screen.findByRole('alert');
    expect(button.disabled).toBe(false);
  });

  it('should clear the previous error when trying again', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: 'Invalid credentials' }, { status: 401 }));
    fetchMock.mockReturnValueOnce(new Promise(() => {}));

    await submitLogin();
    await screen.findByRole('alert');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('should take admins to the admin page', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ token: 'abc.def.ghi' }));
    fetchMock.mockResolvedValueOnce(Response.json({ name: 'Asha Menon', role: 'ADMIN' }));

    await submitLogin();

    expect((await screen.findByRole('heading', { level: 1, name: /Home|Admin page/ })).textContent).toBe('Admin page');
  });
});
