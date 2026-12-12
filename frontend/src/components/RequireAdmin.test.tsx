import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RequireAdmin } from './RequireAdmin';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

async function openAdminAs(role: string) {
  fetchMock.mockResolvedValue(Response.json({ id: 1, name: 'Asha Menon', role }));
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<h1>Admin page</h1>} />
        </Route>
        <Route path="/" element={<h1>Home</h1>} />
      </Routes>
    </MemoryRouter>,
  );
  return (await screen.findByRole('heading')).textContent;
}

describe('RequireAdmin', () => {
  it('should send non-admins to the home page', async () => {
    expect(await openAdminAs('USER')).toBe('Home');
  });

  it('should show the page to admins', async () => {
    expect(await openAdminAs('ADMIN')).toBe('Admin page');
  });
});
