import { motion } from 'framer-motion';
import { BrainCircuit, FileSearch, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BlurText } from './motion/BlurText';
import { ScoreRing } from './motion/ScoreRing';
import { ShinyText } from './motion/ShinyText';
import { SpotlightCard } from './motion/SpotlightCard';
import { AnimatedCheckPulse, AnimatedSparkIcon } from './ui21/AnimatedIcons';
import { GlowButton } from './ui21/GlowButton';
import { LiquidMetalButton } from './ui21/LiquidMetalButton';

export function HeroShowcase() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handlePrimaryAction = () => {
    document.getElementById('active-jobs')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative mb-12 pt-4">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <ShinyText>Move cursor &amp; click anywhere • Hybrid AI Recruitment</ShinyText>
          </motion.div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] leading-[1.08]">
            <BlurText text="Hire Smarter. Screen Resumes with Kinetic AI." />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 max-w-2xl text-base text-zinc-300 leading-relaxed"
          >
            Powered by Apache Tika &amp; Google Gemini—extracting verified skill evidence from
            PDF/DOCX resumes, ranking top applicants in real time, and generating tailored
            interview questions.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-7 flex flex-wrap items-center gap-3.5"
          >
            <LiquidMetalButton
              label="Explore Active Roles"
              onClick={handlePrimaryAction}
              icon={<AnimatedSparkIcon className="h-4 w-4 text-cyan-300" />}
            />

            {user?.role === 'HR' ? (
              <GlowButton variant="violet" onClick={() => navigate('/hr/dashboard')} className="!py-2.5 !px-5 !rounded-full">
                Open HR Studio →
              </GlowButton>
            ) : user?.role === 'CANDIDATE' ? (
              <GlowButton variant="emerald" onClick={() => navigate('/candidate/applications')} className="!py-2.5 !px-5 !rounded-full">
                My Applications →
              </GlowButton>
            ) : (
              <GlowButton variant="cyan" onClick={() => navigate('/register')} className="!py-2.5 !px-5 !rounded-full">
                Create Recruiter / Candidate Account
              </GlowButton>
            )}
          </motion.div>
        </div>

        {/* Temporal Loom Animated Beam Card */}
        <div className="lg:col-span-5">
          <SpotlightCard className="p-5" spotlightColor="rgba(139, 92, 246, 0.24)">
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <BrainCircuit className="h-4 w-4 text-cyan-300" />
                <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Temporal Loom Pipeline
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-300 border border-emerald-400/30">
                <AnimatedCheckPulse className="h-3 w-3" />
                SYNCED
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-zinc-950/75 p-4">
              <div>
                <div className="font-display text-sm font-bold text-white">Senior Java Full Stack</div>
                <div className="mt-0.5 font-mono-tech text-[11px] text-zinc-400">
                  Tika Magic-Byte • Gemini Schema
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 font-mono-tech text-[11px]">
                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-emerald-300 border border-emerald-400/25">
                    Spring Boot
                  </span>
                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-emerald-300 border border-emerald-400/25">
                    MySQL 8
                  </span>
                  <span className="rounded-md bg-rose-500/15 px-2 py-0.5 text-rose-300 border border-rose-400/25">
                    Gap: Docker
                  </span>
                </div>
              </div>
              <ScoreRing score={91} size={68} />
            </div>

            {/* Animated Signal Track */}
            <div className="my-3 rounded-xl border border-white/10 bg-zinc-950/60 p-3">
              <div className="relative flex items-center justify-between font-mono-tech text-[10px] text-zinc-400">
                <div className="absolute inset-x-6 top-1/2 h-[2px] -translate-y-1/2 bg-white/10 overflow-hidden">
                  <motion.div
                    className="h-full w-16 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
                    animate={{ x: ['-4rem', '22rem'] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                  />
                </div>
                <span className="relative z-10 rounded-md border border-white/15 bg-zinc-900 px-2 py-1 text-cyan-200">
                  PDF/DOCX
                </span>
                <span className="relative z-10 rounded-md border border-white/15 bg-zinc-900 px-2 py-1 text-violet-200">
                  Tika Parse
                </span>
                <span className="relative z-10 rounded-md border border-cyan-400/35 bg-cyan-500/15 px-2 py-1 text-cyan-200">
                  Gemini AI
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                <FileSearch className="mx-auto mb-1 h-4 w-4 text-cyan-300" />
                <div className="text-[11px] font-semibold text-zinc-200">Secure Store</div>
                <div className="text-[10px] text-zinc-500">UUID + SHA256</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                <Sparkles className="mx-auto mb-1 h-4 w-4 text-violet-300" />
                <div className="text-[11px] font-semibold text-zinc-200">5 Questions</div>
                <div className="text-[10px] text-zinc-500">Skill-grounded</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                <AnimatedCheckPulse className="mx-auto mb-1 h-4 w-4 text-emerald-300" />
                <div className="text-[11px] font-semibold text-zinc-200">Audit Trail</div>
                <div className="text-[10px] text-zinc-500">Human in loop</div>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
