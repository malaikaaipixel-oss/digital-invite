'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { validateRedirectPath } from '@/lib/auth/safe-redirect';
import { Spinner } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailUnconfirmed, setEmailUnconfirmed] = useState(false);
  const [resendStatus, setResendStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleResendConfirmation = async () => {
    if (!email.trim()) return;
    setResendStatus('sending');
    try {
      const supabase = createClient();
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: {
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/api/auth/callback`,
        },
      });
      setResendStatus(resendError ? 'error' : 'sent');
    } catch {
      setResendStatus('error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEmailUnconfirmed(false);
    setResendStatus('idle');

    if (!email.trim()) { setError('Email is required'); return; }
    if (!password || password.length < 6) { setError('Password must be at least 6 characters'); return; }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        const msg = authError.message.toLowerCase();
        if (msg.includes('email not confirmed')) {
          setEmailUnconfirmed(true);
          setError('Please confirm your email address before signing in. Check your inbox for a confirmation link.');
        } else {
          setError('Invalid email or password');
        }
        return;
      }

      const validRedirect = validateRedirectPath(
        searchParams.get('redirect'),
        window.location.origin,
      );
      router.push(validRedirect || '/dashboard');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h1 className="text-xl font-bold text-ink">Sign in</h1>
      <p className="mt-1 text-sm text-muted">Welcome back to Digital Invite</p>

      {error && (
        <div className="mt-4 rounded-xl bg-danger/10 border border-danger/20 px-4 py-3 text-sm text-danger" role="alert">
          {error}
          {emailUnconfirmed && (
            <div className="mt-2">
              {resendStatus === 'sent' ? (
                <p className="text-sm text-green-700">Confirmation email sent! Check your inbox.</p>
              ) : resendStatus === 'error' ? (
                <p className="text-sm text-danger">Failed to resend. Please try again.</p>
              ) : (
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={resendStatus === 'sending'}
                  className="mt-1 text-sm font-medium text-accent hover:underline disabled:opacity-50"
                >
                  {resendStatus === 'sending' ? 'Sending…' : 'Resend confirmation email'}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
            autoComplete="current-password"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full gap-2">
          {loading && <Spinner className="h-4 w-4" />}
          Sign in
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-medium text-accent hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="card animate-pulse h-96" />}>
      <LoginForm />
    </Suspense>
  );
}
