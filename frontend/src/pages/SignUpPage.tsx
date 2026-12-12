import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AuthLayout } from '../components/AuthLayout';
import { Field } from '../components/Field';
import { api } from '../lib/api';

export function SignUpPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { name, email, password } = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setPending(true);
    try {
      await api('/auth/register', { method: 'POST', body: { name, email, password } });
      const { token } = await api<{ token: string }>('/auth/login', { method: 'POST', body: { email, password } });
      localStorage.setItem('token', token);
      navigate('/');
    } catch (failure) {
      setError((failure as Error).message);
      setPending(false);
    }
  }

  return (
    <AuthLayout
      title="Get on the list"
      intro="Create an account to book your first ticket."
      submitLabel="Create account"
      pendingLabel="Creating account"
      pending={pending}
      error={error}
      onSubmit={handleSubmit}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-lamp underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <Field label="Name" name="name" autoComplete="name" required />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="new-password" required />
    </AuthLayout>
  );
}
