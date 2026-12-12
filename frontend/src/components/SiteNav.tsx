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
    <nav className="relative z-10 flex h-24 flex-wrap content-center items-center justify-between gap-x-8 gap-y-3 px-4 text-sm font-medium sm:h-16 sm:flex-nowrap sm:px-8 sm:text-base">
      <p className="font-poster text-2xl uppercase sm:text-3xl">Matinee Row</p>

      {/* On phones the page links drop to their own row. */}
      <div className="flex gap-6 max-sm:order-last max-sm:w-full sm:ml-auto sm:gap-8">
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
      </div>

      <div className="flex min-w-0 items-center gap-4 sm:border-l sm:border-rail sm:pl-8">
        {user && <span className="max-w-32 truncate text-dust sm:max-w-40">{user.name}</span>}
        <button type="button" onClick={endSession} className="shrink-0 underline-offset-8 hover:underline">
          Log out
        </button>
      </div>
    </nav>
  );
}
