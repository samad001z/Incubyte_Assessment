import { NavLink } from 'react-router';
import { endSession } from '../lib/session';

const link = 'underline-offset-8 hover:underline aria-[current=page]:underline';

export function SiteNav() {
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
        <button type="button" onClick={endSession}>
          Log out
        </button>
      </div>
    </nav>
  );
}
