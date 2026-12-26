import { motion } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BlurText } from './motion/BlurText';
import { ScoreRing } from './motion/ScoreRing';
import { SpotlightCard } from './motion/SpotlightCard';

export function HeroShowcase() {
  const { user } = useAuth();

  return (
    <section className="mb-12 border-b-2 border-[#111111] pb-10 pt-4">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        {/* Left Swiss Editorial Headline + Animated Pipeline Diagram */}
        <div className="lg:col-span-7">
          <div className="mb-4 inline-flex items-center gap-2 border-2 border-[#111111] bg-[#D4FF38] px-3 py-1 font-mono-tech text-[11px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#111111]">
            <span className="h-2 w-2 bg-[#111111] animate-pulse" />
            HYBRID AI SCREENING // TIKA + GEMINI
          </div>

          <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#111111] sm:text-6xl">
            <BlurText text="HIRE BEYOND THE KEYWORDS." />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="mt-4 max-w-xl text-base font-medium text-neutral-700 leading-relaxed"
          >
            An explainable talent workbench where candidates get real skill-gap clarity and
            recruiters turn stacks of PDFs into a ranked shortlist + 5 tailored interview
            questions.
          </motion.p>

          {/* Animated SVG Pipeline Graphic */}
          <div className="mt-6 border-2 border-[#111111] bg-[#FFFDF8] p-3 shadow-[4px_4px_0px_#111111]">
            <div className="mb-2 flex items-center justify-between font-mono-tech text-[10px] font-bold uppercase text-neutral-500">
              <span>SIGNAL PIPELINE</span>
              <span>LATENCY: REALTIME / BATCH</span>
            </div>
            <svg viewBox="0 0 600 66" className="w-full h-auto" aria-label="AI screening pipeline">
              <line x1="65" y1="33" x2="535" y2="33" stroke="#111111" strokeWidth="2.5" strokeDasharray="6 4" />
              <motion.circle
                cy="33"
                r="5.5"
                fill="#FF4D2E"
                stroke="#111111"
                strokeWidth="2"
                animate={{ cx: [65, 220, 380, 535] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              />
              {[
                { x: 10, label: '01 PDF/DOCX', fill: '#EDE8DC' },
                { x: 165, label: '02 TIKA PARSE', fill: '#FFFDF8' },
                { x: 325, label: '03 GEMINI AI', fill: '#D4FF38' },
                { x: 475, label: '04 RANK POOL', fill: '#111111', dark: true },
              ].map((node) => (
                <g key={node.label}>
                  <rect
                    x={node.x}
                    y="14"
                    width="115"
                    height="38"
                    fill={node.fill}
                    stroke="#111111"
                    strokeWidth="2"
                  />
                  <text
                    x={node.x + 57.5}
                    y="37"
                    textAnchor="middle"
                    fill={node.dark ? '#D4FF38' : '#111111'}
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#active-jobs"
              className="swiss-btn inline-flex items-center gap-2 bg-[#111111] px-5 py-3 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#D4FF38]"
            >
              EXPLORE OPENINGS
              <ArrowDownRight className="h-4 w-4" />
            </a>

            {user?.role === 'HR' ? (
              <Link
                to="/hr/dashboard"
                className="swiss-btn bg-[#D4FF38] px-5 py-3 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#111111]"
              >
                OPEN HR STUDIO →
              </Link>
            ) : user?.role === 'CANDIDATE' ? (
              <Link
                to="/candidate/applications"
                className="swiss-btn bg-[#FFFDF8] px-5 py-3 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#111111]"
              >
                MY APPLICATIONS →
              </Link>
            ) : (
              <Link
                to="/register"
                className="swiss-btn bg-[#FFFDF8] px-5 py-3 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#111111]"
              >
                JOIN AS HR / CANDIDATE →
              </Link>
            )}
          </div>
        </div>

        {/* Right Physical Boarding-Pass / Talent Dossier Card */}
        <div className="lg:col-span-5">
          <SpotlightCard className="overflow-hidden">
            <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#111111] px-5 py-3 text-white">
              <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#D4FF38]">
                DOSSIER // SAMPLE-089
              </span>
              <motion.span
                initial={{ rotate: -12, scale: 1.3, opacity: 0 }}
                animate={{ rotate: -4, scale: 1, opacity: 1 }}
                transition={{ delay: 0.4, type: 'spring', stiffness: 280, damping: 18 }}
                className="border-2 border-[#D4FF38] bg-[#D4FF38] px-2 py-0.5 font-mono-tech text-[10px] font-extrabold uppercase text-[#111111]"
              >
                SHORTLISTED
              </motion.span>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-mono-tech text-[10px] font-bold uppercase text-neutral-500">
                    TARGET ROLE
                  </div>
                  <div className="font-display text-xl font-extrabold text-[#111111]">
                    Java Full Stack Dev
                  </div>
                  <div className="mt-0.5 font-mono-tech text-xs text-neutral-600">
                    Bengaluru • 12–18 LPA • 30d Notice
                  </div>
                </div>
                <ScoreRing score={89} size={64} />
              </div>

              <div className="border-t-2 border-dashed border-[#111111]/40 pt-4">
                <div className="mb-2 font-mono-tech text-[10px] font-bold uppercase text-neutral-500">
                  EVIDENCE MATRIX
                </div>
                <div className="flex flex-wrap gap-1.5 font-mono-tech text-[11px] font-bold">
                  <span className="border border-[#111111] bg-[#D4FF38] px-2 py-0.5">+ Spring Boot</span>
                  <span className="border border-[#111111] bg-[#D4FF38] px-2 py-0.5">+ MySQL 8</span>
                  <span className="border border-[#111111] bg-[#D4FF38] px-2 py-0.5">+ JWT Auth</span>
                  <span className="border border-[#111111] bg-[#FFE4DF] px-2 py-0.5 text-[#B91C1C]">
                    ! Docker K8s
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 border-2 border-[#111111] bg-[#EDE8DC] font-mono-tech text-center">
                <div className="border-r-2 border-[#111111] p-2">
                  <div className="text-xs font-extrabold text-[#111111]">TIKA</div>
                  <div className="text-[9px] text-neutral-600">MAGIC CHECK</div>
                </div>
                <div className="border-r-2 border-[#111111] p-2">
                  <div className="text-xs font-extrabold text-[#111111]">5 QS</div>
                  <div className="text-[9px] text-neutral-600">GENERATED</div>
                </div>
                <div className="p-2 bg-[#D4FF38]">
                  <div className="text-xs font-extrabold text-[#111111]">AUDIT</div>
                  <div className="text-[9px] text-[#111111]">LOGGED</div>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
