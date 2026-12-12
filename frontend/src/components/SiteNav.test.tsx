import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { SiteNav } from './SiteNav';

afterEach(() => {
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
});
