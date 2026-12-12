import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router';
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
    <form onSubmit={handleSubmit}>
      <label htmlFor="name">Name</label>
      <input id="name" name="name" />
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" />
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" />
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={pending}>Create account</button>
    </form>
  );
}
