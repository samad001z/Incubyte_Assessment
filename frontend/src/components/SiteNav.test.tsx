import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteNav } from './SiteNav';

const fetchMock = vi.fn<typeof fetch>();
const asha = { id: 1, name: 'Asha Menon', email: 'asha@example.com', role: 'USER' };

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockResolvedValue(Response.json(asha));
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  localStorage.clear();
});

function renderNav() {
  render(
    <MemoryRouter>
      <SiteNav />
    </MemoryRouter>,
  );
}

describe('SiteNav', () => {
  it('should end the session when the user logs out', async () => {
    localStorage.setItem('token', 'abc.def.ghi');
    renderNav();

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    expect(localStorage.getItem('token')).toBeNull();
  });

  it('should name the user', async () => {
    renderNav();

    await screen.findByText('Asha Menon');
    expect(fetchMock.mock.lastCall![0]).toBe('/api/auth/me');
  });

  it('should not show an admin link to anyone, admins included', async () => {
    fetchMock.mockResolvedValue(Response.json({ ...asha, role: 'ADMIN' }));

    renderNav();

    await screen.findByText('Asha Menon');
    expect(screen.queryByRole('link', { name: 'Admin' })).toBeNull();
  });
});
