import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 py-12 text-center">
      <div className="mb-8">
        <Logo />
      </div>

      <h1 className="max-w-lg text-4xl font-bold tracking-tight text-ink sm:text-5xl">
        Beautiful invitations, effortlessly managed
      </h1>

      <p className="mt-4 max-w-md text-lg text-muted">
        Create stunning birthday and wedding invitations. Manage guests, track RSVPs, and send invitations all in one place.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/register" className="btn-primary px-8 py-3">
          Get Started
        </Link>
        <Link href="/login" className="btn-secondary px-8 py-3">
          Sign In
        </Link>
      </div>
    </div>
  );
}
