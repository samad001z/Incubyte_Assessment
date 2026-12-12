import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { api } from '../lib/api';
import { endSession } from '../lib/session';

const link = 'underline-offset-8 hover:underline aria-[current=page]:underline';

export function SiteNav() {
  const [user, setUser] = useState<{ name: string; role: string }>();

  useEffect(() => {
    // Without a profile the nav still works; it just shows no name or admin link.
    api<{ name: string; role: string }>('/auth/me').then(setUser, () => {});
  }, []);

  return (
    <nav className="relative z-10 flex h-16 items-center justify-between px-4 sm:px-8">
      <p className="font-poster text-2xl uppercase sm:text-3xl">Matinee Row</p>
      <div className="flex gap-5 text-sm font-medium sm:gap-8 sm:text-base">
        <NavLink to="/" className={link}>
          What&rsquo;s on
        </NavLink>
        <NavLink to="/bookings" className={link}>
          My bookings
        </NavLink>
        {user?.role === 'ADMIN' && (
          <NavLink to="/admin" className={link}>
            Admin
          </NavLink>
        )}
        {user && <span>{user.name}</span>}
        <button type="button" onClick={endSession}>
          Log out
        </button>
      </div>
    </nav>
  );
}
