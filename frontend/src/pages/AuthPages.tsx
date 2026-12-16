import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SignIn, SignUp } from '@clerk/react';

export function PageShell({ children, testId }: { children: ReactNode; testId?: string }) {
  return (
    <div className="min-h-screen bg-canvas px-4 py-8" data-testid={testId}>
      <div className="mx-auto flex max-w-3xl items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2" data-testid="back-home-link">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-600 text-white shadow-sm">
            <ArrowRight size={19} strokeWidth={2.4} />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-ink">Tame</span>
        </Link>
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink">
          <ArrowLeft size={14} /> Back to Tame
        </Link>
      </div>
      <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center">{children}</div>
    </div>
  );
}

export function SignInPage() {
  return (
    <PageShell testId="sign-in-page">
      <p className="mb-6 max-w-sm text-center text-sm text-ink-soft">
        An account is only needed for Pro, referrals and coupons. Your journal and daily data never leave this device.
      </p>
      <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />
    </PageShell>
  );
}

export function SignUpPage() {
  return (
    <PageShell testId="sign-up-page">
      <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
    </PageShell>
  );
}
