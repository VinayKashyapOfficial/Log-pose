import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Eye, EyeOff, Lock, LogIn, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { getArcArt } from '../data/arcArtwork';
import type { AuthResult } from '../store/useAuth';
import { Button, Dialog, Input, Tabs } from './core-ui';
import { LogPoseMark } from './icons/BrandMark';
import { SaveGuide } from './SaveGuide';
import { WallpaperBackdrop } from './WallpaperBackdrop';

interface LoginViewProps {
  onSignIn: (email: string, password: string) => Promise<AuthResult>;
  onRegister: (email: string, password: string) => Promise<AuthResult>;
}

const SHOWCASE_CARDS: Array<{ id: Parameters<typeof getArcArt>[0]; label: string }> = [
  { id: 'romance-dawn', label: 'East Blue' },
  { id: 'orange-town', label: 'Orange Town' },
  { id: 'arabasta', label: 'Arabasta' },
  { id: 'skypiea', label: 'Sky Island' },
  { id: 'water-7', label: 'Water 7' },
  { id: 'baratie', label: 'Baratie' },
];

export const LoginView: React.FC<LoginViewProps> = ({
  onSignIn,
  onRegister,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const result =
        mode === 'login'
          ? await onSignIn(email, password)
          : await onRegister(email, password);
      if (!result.ok) {
        setError(result.error);
      } else {
        setPassword('');
        if (result.message) {
          setNotice(result.message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden font-gellix flex items-center justify-center p-4 sm:p-6 lg:p-10"
      style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
    >
      {/* Shared One Piece island wallpaper with soft 10% blur */}
      <WallpaperBackdrop />

      {/* Split Showcase Shell */}
      <div className="relative z-10 w-full max-w-[1040px] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center amp-animate-in">
        {/* Left: Dreamy One Piece Art Collage Showcase */}
        <section className="lg:col-span-7 space-y-5">
          <div className="flex items-center gap-3.5">
            <LogPoseMark size={52} />
            <div>
              <h1
                className="font-nautical text-4xl sm:text-5xl font-bold leading-none"
                style={{ color: 'var(--text-primary)' }}
              >
                Log Pose
              </h1>
              <p
                className="mt-1 text-xs font-bold uppercase tracking-[0.18em]"
                style={{ color: 'var(--op-gold-bright)' }}
              >
                One Piece Watch Tracker
              </p>
            </div>
          </div>

          <p className="max-w-lg text-sm sm:text-base font-semibold leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Track every arc, episode, and movie in exact chronological order — completely{' '}
            <span
              className="inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 align-middle font-bold"
              style={{
                backgroundColor: 'rgba(228, 178, 74, 0.2)',
                borderColor: 'rgba(247, 209, 112, 0.6)',
                color: 'var(--op-gold-bright)',
              }}
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              spoiler-free.
            </span>
          </p>

          {/* 3×2 Scenic One Piece Art Gallery (Spoiler-Free Classics) */}
          <div className="hidden sm:grid grid-cols-3 gap-3 pt-1">
            {SHOWCASE_CARDS.map((item) => (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-2xl border aspect-[4/3]"
                style={{
                  borderColor: 'var(--op-border-gold)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <img
                  src={getArcArt(item.id, true)}
                  alt={item.label}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(7, 12, 20, 0.85) 0%, transparent 55%)',
                  }}
                />
                <span
                  className="absolute bottom-2 left-2.5 font-nautical text-sm"
                  style={{ color: 'var(--amp-white)' }}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          {/* Compact Mobile Preview Strip */}
          <div className="grid grid-cols-3 gap-2 sm:hidden">
            {SHOWCASE_CARDS.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="relative aspect-[4/3] overflow-hidden rounded-xl border"
                style={{ borderColor: 'var(--op-border-gold)' }}
              >
                <img
                  src={getArcArt(item.id, true)}
                  alt={item.label}
                  className="h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(to top, rgba(7,12,20,0.85), transparent 60%)' }}
                />
                <span className="absolute bottom-1 left-2 font-nautical text-[11px]" style={{ color: 'var(--amp-white)' }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Crystal Frosted-Glass Email Login Card */}
        <section
          className="lg:col-span-5 rounded-3xl border p-6 sm:p-8 space-y-5 lp-glass lp-crystal-card"
          style={{
            backgroundColor: 'rgba(10, 22, 42, 0.34)',
            borderColor: 'rgba(220, 238, 255, 0.28)',
            boxShadow:
              '0 26px 64px rgba(0, 6, 18, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.32), inset 1px 0 0 rgba(255, 255, 255, 0.14)',
          }}
        >
          <div className="flex flex-col items-center text-center gap-2">
            <LogPoseMark size={56} />
            <h2 className="font-nautical text-2xl leading-tight" style={{ color: 'var(--text-primary)' }}>
              {mode === 'login' ? 'Welcome Back' : 'Start Your Voyage'}
            </h2>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              {mode === 'login'
                ? 'Sign in with your email to unlock your saved progress on this device.'
                : 'Create an account saved privately on this device.'}
            </p>
          </div>

          <Tabs
            fullWidth
            value={mode}
            onChange={(val) => {
              setMode(val);
              setError('');
              setNotice('');
            }}
            options={[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Create Account' },
            ]}
          />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                Email Address
              </label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                leadingIcon={<Mail className="h-4 w-4" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  borderColor: 'rgba(220, 238, 255, 0.22)',
                  backdropFilter: 'blur(12px)',
                }}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                Password
              </label>
              <div className="relative flex items-center">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter password'}
                  className="w-full"
                  style={{
                    paddingRight: '2.5rem',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    borderColor: 'rgba(220, 238, 255, 0.22)',
                    backdropFilter: 'blur(12px)',
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{ color: 'var(--text-muted)' }}
                  className="absolute right-2.5 p-1 rounded cursor-pointer hover:opacity-80"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p
                className="rounded-lg border px-3 py-2 text-xs font-semibold"
                style={{
                  borderColor: 'var(--amp-red)',
                  backgroundColor: 'rgba(229, 62, 73, 0.16)',
                  color: 'var(--text-primary)',
                }}
              >
                {error}
              </p>
            )}

            {notice && (
              <p
                className="flex items-start gap-2 rounded-lg border px-3 py-2 text-xs font-semibold"
                style={{
                  borderColor: 'var(--op-gold)',
                  backgroundColor: 'rgba(228, 178, 74, 0.14)',
                  color: 'var(--op-gold-bright)',
                }}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{notice}</span>
              </p>
            )}

            <Button type="submit" variant="primary" isLoading={loading} className="w-full h-10 font-bold">
              {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          <div className="space-y-3 text-center">
            <p
              className="flex items-center justify-center gap-1.5 text-xs font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Lock className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--op-gold-bright)' }} />
              Your account is saved safely and securely.
            </p>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold cursor-pointer transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
              style={{
                backgroundColor: 'rgba(228, 178, 74, 0.22)',
                borderColor: 'rgba(247, 209, 112, 0.72)',
                color: 'var(--op-gold-bright)',
                boxShadow: '0 6px 20px rgba(228, 178, 74, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
              }}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              Read me — how your save works &amp; backup tips
            </button>
          </div>
        </section>
      </div>

      <Dialog
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Read Me — Save & Safety Guide"
        description="Important notes about local accounts, data safety, and moving between devices."
      >
        <SaveGuide />
      </Dialog>
    </div>
  );
};
