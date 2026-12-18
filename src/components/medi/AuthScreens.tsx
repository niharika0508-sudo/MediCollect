import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { ScreenId, UserSession } from '../../types/medicollect';
import { BackHeader } from './MediUI';

interface AuthScreensProps {
  screen: 'splash' | 'login' | 'signup' | 'forgot_password';
  onNavigate: (screen: ScreenId) => void;
  onBack: () => void;
  onLoginSuccess: (user: Partial<UserSession>) => void;
  onGoogleSignIn: () => Promise<void>;
  isGoogleAuthenticated: boolean;
}

export const AuthScreens: React.FC<AuthScreensProps> = ({
  screen,
  onNavigate,
  onBack,
  onLoginSuccess,
  onGoogleSignIn,
  isGoogleAuthenticated,
}) => {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [fullName, setFullName] = useState('');
  const [facility, setFacility] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (screen === 'splash') {
    return (
      <div className="min-h-screen bg-[#1657A8] text-white flex flex-col justify-between px-6 py-10">
        <div />
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-3xl bg-[#D81B60] flex items-center justify-center shadow-lg">
            <Plus className="w-12 h-12 text-white stroke-[2.5]" />
          </div>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white">MediCollect</h1>
          <div className="mt-3 w-12 h-1 rounded-full bg-[#EAB32E]" />
          <p className="mt-4 text-base text-white/95 max-w-[260px] leading-snug">
            Segregate, log and track medical waste, safely.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate(isGoogleAuthenticated ? 'home' : 'login')}
          className="w-full h-14 rounded-2xl bg-[#EAB32E] hover:bg-[#DFAA24] active:scale-[0.99] text-[#0F2B5B] font-bold text-base transition"
        >
          Get started
        </button>
      </div>
    );
  }

  if (screen === 'login') {
    const handleSignInSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMsg('');
      const trimmedEmail = loginEmail.trim();
      const firstPart = trimmedEmail ? trimmedEmail.split('@')[0].split('.')[0] : 'Ananya';
      const formattedFirst = firstPart.charAt(0).toUpperCase() + firstPart.slice(1);
      onLoginSuccess(
        trimmedEmail
          ? {
              email: trimmedEmail,
              firstName: formattedFirst,
              fullName: formattedFirst === 'Ananya' ? 'Ananya Rao' : `${formattedFirst} Staff`,
              initials: formattedFirst.slice(0, 2).toUpperCase(),
            }
          : {},
      );
    };

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div>
          <BackHeader
            title="Welcome back"
            subtitle="Sign in with your facility account."
            onBack={onBack}
          />

          <form onSubmit={handleSignInSubmit} className="px-4 pt-2 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Email or staff ID
              </label>
              <input
                type="text"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="name@hospital.org"
                className="w-full h-13 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] placeholder:text-[#64748B] focus:outline-none focus:border-[#1657A8]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full h-13 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] placeholder:text-[#64748B] focus:outline-none focus:border-[#1657A8]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setResetSent(false);
                  onNavigate('forgot_password');
                }}
                className="text-sm font-semibold text-[#D81B60] underline underline-offset-2"
              >
                Forgot password?
              </button>
            </div>

            {errorMsg && <p className="text-xs text-[#D81B60]">{errorMsg}</p>}

            <button
              type="submit"
              className="w-full h-14 rounded-2xl bg-[#D81B60] hover:bg-[#C2185B] active:scale-[0.99] text-white font-bold text-base transition"
            >
              Sign in
            </button>

            <button
              type="button"
              onClick={async () => {
                setErrorMsg('');
                try {
                  await onGoogleSignIn();
                } catch (err) {
                  setErrorMsg(err instanceof Error ? err.message : 'Google sign-in cancelled.');
                }
              }}
              className="w-full h-12 rounded-2xl border border-[#1657A8] text-[#1657A8] hover:bg-[#EBF2FC] font-semibold text-sm transition"
            >
              Continue with Google (Cloud Sync)
            </button>
          </form>
        </div>

        <div className="py-6 px-4 text-center text-sm text-[#526480]">
          New to MediCollect?{' '}
          <button
            type="button"
            onClick={() => onNavigate('signup')}
            className="font-semibold text-[#1657A8] underline underline-offset-2"
          >
            Create account
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'signup') {
    const handleCreateSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const name = fullName.trim() || 'Ananya Rao';
      const first = name.split(/\s+/)[0];
      const parts = name.split(/\s+/);
      const initials =
        parts.length > 1
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : name.slice(0, 2).toUpperCase();

      onLoginSuccess({
        fullName: name,
        firstName: first,
        facility: facility.trim() || "St. Mary's Hospital",
        email: signupEmail.trim() || 'ananya.rao@stmarys.org',
        initials,
      });
    };

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div>
          <BackHeader title="Create account" onBack={onBack} />

          <form id="signup-form" onSubmit={handleCreateSubmit} className="px-4 pt-2 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Full name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ananya Rao"
                className="w-full h-13 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] placeholder:text-[#64748B] focus:outline-none focus:border-[#1657A8]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Facility
              </label>
              <input
                type="text"
                value={facility}
                onChange={(e) => setFacility(e.target.value)}
                placeholder="St. Mary's Hospital"
                className="w-full h-13 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] placeholder:text-[#64748B] focus:outline-none focus:border-[#1657A8]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Work email
              </label>
              <input
                type="email"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                placeholder="name@hospital.org"
                className="w-full h-13 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] placeholder:text-[#64748B] focus:outline-none focus:border-[#1657A8]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full h-13 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] placeholder:text-[#64748B] focus:outline-none focus:border-[#1657A8]"
              />
            </div>
          </form>
        </div>

        <div className="p-4">
          <button
            type="submit"
            form="signup-form"
            className="w-full h-14 rounded-2xl bg-[#D81B60] hover:bg-[#C2185B] active:scale-[0.99] text-white font-bold text-base transition"
          >
            Create account
          </button>
        </div>
      </div>
    );
  }

  // 4_Forgot_password
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <BackHeader
        title="Reset password"
        subtitle="Enter your work email and we'll send a reset link."
        onBack={onBack}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setResetSent(true);
        }}
        className="px-4 pt-2 space-y-4"
      >
        <div>
          <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
            Work email
          </label>
          <input
            type="email"
            required
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            placeholder="name@hospital.org"
            className="w-full h-13 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] placeholder:text-[#64748B] focus:outline-none focus:border-[#1657A8]"
          />
        </div>

        <button
          type="submit"
          className="w-full h-14 rounded-2xl bg-[#D81B60] hover:bg-[#C2185B] active:scale-[0.99] text-white font-bold text-base transition"
        >
          Send reset link
        </button>

        {resetSent && (
          <div className="p-3.5 rounded-xl bg-[#EBF2FC] text-[#0F2B5B] text-sm">
            Reset link dispatched to <strong>{resetEmail || 'your work email'}</strong>.{' '}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="underline font-semibold text-[#1657A8]"
            >
              Return to Sign in
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
