import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AuthLayout } from '../components/AuthLayout';
import { Field } from '../components/Field';
import { api } from '../lib/api';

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
      // The navigation has no admin link, so this is how admins reach their page.
      const isAdmin = await api<{ role: string }>('/auth/me').then(
        (user) => user.role === 'ADMIN',
        () => false,
      );
      navigate(isAdmin ? '/admin' : '/');
    } catch (failure) {
      setError((failure as Error).message);
      setPending(false);
    }
  }

  return (
    <AuthLayout
      title="Take your seat"
      intro="Log in to book tickets and manage your bookings."
      submitLabel="Log in"
      pendingLabel="Logging in"
      pending={pending}
      error={error}
      onSubmit={handleSubmit}
      footer={
        <>
          New here?{' '}
          <Link to="/signup" className="text-lamp underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
    </AuthLayout>
  );
}
