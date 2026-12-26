import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, Lock, Mail, Phone, User, UserSearch } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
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
        <div className="border-b-2 border-[#111111] bg-[#111111] px-6 py-3 font-mono-tech text-xs font-bold uppercase tracking-widest text-[#D4FF38]">
          ONBOARDING // CREATE IDENTITY
        </div>

        <div className="p-6 sm:p-7">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-extrabold uppercase text-[#111111]">
              <BlurText text="CREATE ACCOUNT" />
            </h1>
            <p className="mt-1 text-xs font-medium text-neutral-600">
              Select your role to launch either the Candidate or HR workspace
            </p>
          </div>

          {error && (
            <div className="mb-4 border-2 border-[#111111] bg-[#FFE4DF] px-4 py-2.5 font-mono-tech text-xs font-bold text-[#B91C1C]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]">
                Select Role
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('CANDIDATE')}
                  className={`flex items-center gap-2.5 border-2 border-[#111111] p-3 text-left transition cursor-pointer ${
                    role === 'CANDIDATE'
                      ? 'bg-[#D4FF38] shadow-[3px_3px_0px_#111111]'
                      : 'bg-[#F6F3EC] hover:bg-[#EDE8DC]'
                  }`}
                >
                  <Briefcase className="h-4 w-4 text-[#111111] shrink-0" />
                  <div>
                    <div className="font-mono-tech text-xs font-bold uppercase">Candidate</div>
                    <div className="text-[11px] text-neutral-700">Apply &amp; get match</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('HR')}
                  className={`flex items-center gap-2.5 border-2 border-[#111111] p-3 text-left transition cursor-pointer ${
                    role === 'HR'
                      ? 'bg-[#D4FF38] shadow-[3px_3px_0px_#111111]'
                      : 'bg-[#F6F3EC] hover:bg-[#EDE8DC]'
                  }`}
                >
                  <UserSearch className="h-4 w-4 text-[#111111] shrink-0" />
                  <div>
                    <div className="font-mono-tech text-xs font-bold uppercase">HR Recruiter</div>
                    <div className="text-[11px] text-neutral-700">Post &amp; AI screen</div>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="reg-name">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                <input
                  id="reg-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aayush Sharma"
                  required
                  className="w-full border-2 border-[#111111] bg-[#F6F3EC] py-2.5 pl-9 pr-3 text-sm font-medium text-[#111111] placeholder-neutral-400 focus:bg-[#FFFDF8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="reg-email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full border-2 border-[#111111] bg-[#F6F3EC] py-2.5 pl-9 pr-3 text-sm font-medium text-[#111111] placeholder-neutral-400 focus:bg-[#FFFDF8] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="reg-password">
                  Password (min 6)
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                  <input
                    id="reg-password"
                    type="password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full border-2 border-[#111111] bg-[#F6F3EC] py-2.5 pl-9 pr-3 text-sm font-medium text-[#111111] focus:bg-[#FFFDF8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="reg-phone">
                  Phone (optional)
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                  <input
                    id="reg-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full border-2 border-[#111111] bg-[#F6F3EC] py-2.5 pl-9 pr-3 text-sm font-medium text-[#111111] placeholder-neutral-400 focus:bg-[#FFFDF8] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="swiss-btn inline-flex w-full items-center justify-center gap-2 bg-[#111111] px-4 py-3 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#D4FF38] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center font-mono-tech text-xs text-neutral-600">
            ALREADY REGISTERED?{' '}
            <Link to="/login" className="font-bold text-[#111111] underline decoration-2 decoration-[#FF4D2E]">
              SIGN IN
            </Link>
          </p>
        </div>
      </SpotlightCard>
    </div>
  );
}
