import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, Lock, Mail, Phone, User, UserSearch } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { AnimatedSparkIcon } from '../../components/ui21/AnimatedIcons';
import { LiquidMetalButton } from '../../components/ui21/LiquidMetalButton';
import { useAuth } from '../../context/AuthContext';
import type { Role } from '../../types/auth.types';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('CANDIDATE');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const profile = await register({
        fullName,
        email,
        password,
        role,
        phone: phone.trim() || undefined,
      });
      navigate(profile.role === 'HR' ? '/hr/dashboard' : '/');
    } catch (err) {
      setError(extractErrorMessage(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-5 py-10">
      <SpotlightCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-6 py-3">
          <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
            <AnimatedSparkIcon className="h-3.5 w-3.5 text-cyan-400" />
            ONBOARDING // CREATE IDENTITY
          </span>
          <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22D3EE]" />
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">
              <BlurText text="CREATE ACCOUNT" />
            </h1>
            <p className="mt-1.5 text-xs text-zinc-400">
              Select your role to launch either the Candidate or HR AI screening workspace
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2.5 font-mono-tech text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="mb-2 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                Select Role
              </span>
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setRole('CANDIDATE')}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    role === 'CANDIDATE'
                      ? 'border-cyan-400/60 bg-cyan-500/15 shadow-[0_0_24px_-6px_rgba(34,211,238,0.45)]'
                      : 'border-white/15 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
                  }`}
                >
                  <Briefcase className={`h-4 w-4 shrink-0 ${role === 'CANDIDATE' ? 'text-cyan-300' : 'text-zinc-400'}`} />
                  <div>
                    <div className="font-mono-tech text-xs font-semibold uppercase text-white">Candidate</div>
                    <div className="text-[11px] text-zinc-400">Apply &amp; get match</div>
                  </div>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setRole('HR')}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    role === 'HR'
                      ? 'border-violet-400/60 bg-violet-500/15 shadow-[0_0_24px_-6px_rgba(167,139,250,0.45)]'
                      : 'border-white/15 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
                  }`}
                >
                  <UserSearch className={`h-4 w-4 shrink-0 ${role === 'HR' ? 'text-violet-300' : 'text-zinc-400'}`} />
                  <div>
                    <div className="font-mono-tech text-xs font-semibold uppercase text-white">HR Recruiter</div>
                    <div className="text-[11px] text-zinc-400">Post &amp; AI screen</div>
                  </div>
                </motion.button>
              </div>
            </div>

            <div>
              <label
                className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
                htmlFor="reg-name"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="reg-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aayush Sharma"
                  required
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-zinc-500 transition focus:border-cyan-400/60 focus:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
                />
              </div>
            </div>

            <div>
              <label
                className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
                htmlFor="reg-email"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-zinc-500 transition focus:border-cyan-400/60 focus:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
                  htmlFor="reg-password"
                >
                  Password (min 6)
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    id="reg-password"
                    type="password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-3.5 text-sm text-white focus:border-cyan-400/60 focus:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
                  />
                </div>
              </div>

              <div>
                <label
                  className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
                  htmlFor="reg-phone"
                >
                  Phone (optional)
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    id="reg-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-zinc-500 transition focus:border-cyan-400/60 focus:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <LiquidMetalButton
                type="submit"
                disabled={submitting}
                label={submitting ? 'Creating Account...' : 'Create Account'}
                icon={<ArrowRight className="h-4 w-4" />}
                className="w-full"
              />
            </div>
          </form>

          <p className="mt-6 text-center font-mono-tech text-xs text-zinc-400">
            ALREADY REGISTERED?{' '}
            <Link to="/login" className="font-semibold text-cyan-300 underline decoration-cyan-400/50 underline-offset-4 hover:text-cyan-200">
              SIGN IN
            </Link>
          </p>
        </div>
      </SpotlightCard>
    </div>
  );
}
