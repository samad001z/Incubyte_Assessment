import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router';
import { Auditorium } from '../components/Auditorium';
import { api } from '../lib/api';

const field = 'h-12 w-full border border-rail bg-aisle px-3.5 text-base';

export function LoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const credentials = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setPending(true);
    try {
      const { token } = await api<{ token: string }>('/auth/login', { method: 'POST', body: credentials });
      localStorage.setItem('token', token);
      navigate('/');
    } catch (failure) {
      setError((failure as Error).message);
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-dvh grid-rows-[38dvh_1fr] md:grid-cols-[minmax(23rem,2fr)_3fr] md:grid-rows-1">
      <Auditorium rolling={pending} className="size-full md:sticky md:top-0 md:order-last md:h-dvh md:mask-l-from-90%" />

      <div className="flex flex-col px-6 pt-6 pb-10 md:px-10 md:py-12 lg:px-14">
        <p className="font-poster text-3xl uppercase">Matinee Row</p>

        <div className="mt-8 w-full max-w-sm md:my-auto md:pt-8">
          <h1 className="font-poster text-7xl leading-[0.9] text-balance uppercase lg:text-8xl">Take your seat</h1>
          <p className="mt-4 text-pretty text-dust">Log in to book tickets and manage your bookings.</p>

          <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
            <div className="grid gap-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <input id="email" name="email" type="email" autoComplete="email" required className={field} />
            </div>
            <div className="grid gap-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className={field}
              />
            </div>
            {/* Space is kept for the message so the form does not jump when it appears. */}
            <div className="-my-2 min-h-5 text-sm text-red-300">{error && <p role="alert">{error}</p>}</div>
            <button
              type="submit"
              disabled={pending}
              className="h-12 bg-velvet font-semibold transition-colors hover:bg-velvet-deep active:translate-y-px disabled:cursor-wait disabled:bg-aisle disabled:text-dust"
            >
              {pending ? 'Logging in' : 'Log in'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
