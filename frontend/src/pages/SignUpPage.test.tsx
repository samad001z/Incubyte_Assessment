import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SignUpPage } from './SignUpPage';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  localStorage.clear();
});

async function submitSignUp() {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/signup']}>
      <Routes>
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/" element={<h1>Home</h1>} />
      </Routes>
    </MemoryRouter>,
  );
  await user.type(screen.getByLabelText('Name'), 'Asha Menon');
  await user.type(screen.getByLabelText('Email'), 'asha@example.com');
  await user.type(screen.getByLabelText('Password'), 'front-row-7');
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('SignUpPage', () => {
  it('should show the API error when the email is already registered', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'Email already in use' }, { status: 409 }));

    await submitSignUp();

    expect((await screen.findByRole('alert')).textContent).toBe('Email already in use');
  });

  it('should create the account, log in, store the token and go to the home page', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ id: 1 }, { status: 201 }));
    fetchMock.mockResolvedValueOnce(Response.json({ token: 'abc.def.ghi' }));

    await submitSignUp();

    await screen.findByRole('heading', { name: 'Home' });
    expect(localStorage.getItem('token')).toBe('abc.def.ghi');
    expect(fetchMock.mock.calls.map(([url, init]) => [url, init?.body])).toEqual([
      ['/api/auth/register', '{"name":"Asha Menon","email":"asha@example.com","password":"front-row-7"}'],
      ['/api/auth/login', '{"email":"asha@example.com","password":"front-row-7"}'],
    ]);
  });

  it('should disable the button and clear the previous error while trying again', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: 'Email already in use' }, { status: 409 }));
    fetchMock.mockReturnValueOnce(new Promise(() => {}));

    await submitSignUp();
    await screen.findByRole('alert');
    const button = screen.getByRole<HTMLButtonElement>('button');
    expect(button.disabled).toBe(false);

    await userEvent.click(button);

    expect(button.disabled).toBe(true);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
