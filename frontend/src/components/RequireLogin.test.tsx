import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { endSession } from '../lib/session';
import { RequireLogin } from './RequireLogin';

afterEach(() => {
  localStorage.clear();
});

function renderHome() {
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<RequireLogin />}>
          <Route path="/" element={<h1>Home</h1>} />
        </Route>
        <Route path="/login" element={<h1>Login</h1>} />
      </Routes>
    </MemoryRouter>,
  );
  return screen.getByRole('heading').textContent;
}

describe('RequireLogin', () => {
  it('should send logged-out visitors to the login page', () => {
    expect(renderHome()).toBe('Login');
  });

  it('should show the page to logged-in users', () => {
    localStorage.setItem('token', 'abc.def.ghi');

    expect(renderHome()).toBe('Home');
  });

  it('should send the user to login when the session ends while a page is open', () => {
    localStorage.setItem('token', 'abc.def.ghi');
    expect(renderHome()).toBe('Home');

    act(endSession);

    expect(screen.getByRole('heading').textContent).toBe('Login');
    expect(localStorage.getItem('token')).toBeNull();
  });
});
