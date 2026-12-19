'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Spinner } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { Mail } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) { setError('Full name is required'); return; }
    if (fullName.trim().length > 40) { setError('Name must be 40 characters or fewer'); return; }
    if (!email.trim()) { setError('Email is required'); return; }
    if (!password || password.length < 6) { setError('Password must be at least 6 characters'); return; }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/api/auth/callback`,
        },
      });

      if (authError) {
        if (authError.message.includes('already registered')) {
          setError('An account with this email already exists');
        } else {
          setError(authError.message);
        }
        return;
      }

      // Supabase returns a user with no identities when the email is already taken
      // but email confirmation is enabled (no error is thrown in that case)
      if (data.user && data.user.identities?.length === 0) {
        setError('An account with this email already exists');
        return;
      }

      // If no session, email confirmation is required
      if (!data.session) {
        setConfirmationSent(true);
        return;
      }

      // Session exists — email confirmation not required; create host profile now
      if (data.user) {
        await supabase
          .schema('digital_invite')
          .from('host_profiles')
          .upsert({ id: data.user.id, full_name: fullName.trim(), email: email.trim() });
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (confirmationSent) {
    return (
      <div className="card text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/10">
          <Mail className="h-6 w-6 text-accent" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-ink">Check your email</h1>
        <p className="mt-2 text-sm text-muted">
          We sent a confirmation link to <strong className="text-ink">{email}</strong>.
          Click the link in the email to activate your account.
        </p>
        <p className="mt-4 text-xs text-muted">
          Didn&apos;t receive it? Check your spam folder or try registering again.
        </p>
        <Link href="/login" className="btn-secondary mt-6 inline-block">
          Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="card">
      <h1 className="text-xl font-bold text-ink">Create an account</h1>
      <p className="mt-1 text-sm text-muted">Get started with Digital Invite</p>

      {error && (
        <div className="mt-4 rounded-xl bg-danger/10 border border-danger/20 px-4 py-3 text-sm text-danger" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="fullName" className="text-sm font-medium text-ink">Full name</label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="input-field"
            placeholder="Jane Doe"
            autoComplete="name"
            maxLength={40}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium text-ink">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium text-ink">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
            placeholder="••••••••"
            autoComplete="new-password"
          />
          <p className="text-xs text-muted">Must be at least 6 characters</p>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full gap-2">
          {loading && <Spinner className="h-4 w-4" />}
          Create account
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
