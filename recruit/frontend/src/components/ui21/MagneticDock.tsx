import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/* Adapted from 21st.dev @rmahammad/magnetic-dock (id: 23415) */

function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export interface DockItem {
  id: string;
  label: string;
  description?: string;
  badge?: string;
  icon?: React.ReactNode;
  tint?: [string, string];
  active?: boolean;
}

export interface MagneticDockProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  items: DockItem[];
  magnetRadius?: number;
  maxScale?: number;
  lift?: number;
  stiffness?: number;
  damping?: number;
  idleWave?: boolean;
  tooltip?: boolean;
  onSelect?: (id: string) => void;
}

interface Spring {
  x: number;
  v: number;
}

const mkSpring = (x = 0): Spring => ({ x, v: 0 });

function spring(s: Spring, target: number, k: number, c: number, dt: number): number {
  const n = dt > 0.012 ? Math.ceil(dt / 0.008) : 1;
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (-k * (s.x - target) - c * s.v) * h;
    s.x += s.v * h;
  }
  return s.x;
}

const TINTS: ReadonlyArray<[string, string]> = [
  ['#38bdf8', '#6366f1'],
  ['#22d3ee', '#3b82f6'],
  ['#34d399', '#06b6d4'],
  ['#a78bfa', '#6366f1'],
  ['#fbbf24', '#f97316'],
  ['#f43f5e', '#ec4899'],
];

const LIFT_K = 360;
const LIFT_C = 22;
const DRIFT = 0.13;
const DRIFT_K = 300;
const DRIFT_C = 20;
const VERTICAL_REACH = 200;

export function MagneticDock({
  items,
  magnetRadius = 90,
  maxScale = 1.48,
  lift = 20,
  stiffness = 420,
  damping = 26,
  idleWave = true,
  tooltip = true,
  onSelect,
  className,
  ...props
}: MagneticDockProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const barRef = React.useRef<HTMLDivElement | null>(null);
  const iconsRef = React.useRef<Array<HTMLButtonElement | null>>([]);
  const basesRef = React.useRef<Array<{ x: number; y: number }>>([]);
  const pointerRef = React.useRef({ x: -1e4, y: -1e4, inside: false });
  const focusRef = React.useRef(-1);
  const [activeHoverIdx, setActiveHoverIdx] = React.useState<number | null>(null);
  const staticMode = useReducedMotion();

  const count = items.length;
  const labels = items.map((i) => i.label).join('\u0000');

  const params = React.useRef({ magnetRadius, maxScale, lift, stiffness, damping, idleWave, tooltip });
  params.current = { magnetRadius, maxScale, lift, stiffness, damping, idleWave, tooltip };

  React.useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const measure = () => {
      const bx = bar.offsetLeft;
      const by = bar.offsetTop;
      basesRef.current = iconsRef.current.slice(0, count).map((el) => {
        if (!el) return { x: 0, y: 0 };
        const wrap = el.parentElement;
        const wx = wrap ? wrap.offsetLeft : 0;
        const wy = wrap ? wrap.offsetTop : 0;
        return {
          x: bx + wx + el.offsetLeft + el.offsetWidth / 2,
          y: by + wy + el.offsetTop + el.offsetHeight / 2,
        };
      });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    if (rootRef.current) ro.observe(rootRef.current);
    return () => ro.disconnect();
  }, [count, labels]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || staticMode) return;

    const states = Array.from({ length: count }, () => ({
      s: mkSpring(1),
      y: mkSpring(0),
      dx: mkSpring(0),
    }));
    let idleT = 0;
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.visibilityState === 'hidden') return;
      let dt = (now - last) / 1000;
      last = now;
      if (!(dt > 0) || dt > 0.05) dt = 0.016;
      idleT += dt;

      const cfg = params.current;
      const bases = basesRef.current;
      const p = pointerRef.current;
      const w = root.clientWidth;
      const grow = Math.max(0, cfg.maxScale - 1);
      const sigma = Math.max(8, cfg.magnetRadius);

      let px = -1e4;
      let py = -1e4;
      let amp = 0;
      const fi = focusRef.current;

      if (p.inside) {
        px = p.x;
        py = p.y;
        amp = 1;
      } else if (fi >= 0 && bases[fi]) {
        px = bases[fi].x;
        py = bases[fi].y;
        amp = 1;
      } else if (cfg.idleWave) {
        px = w / 2 + Math.sin(idleT * 0.65) * w * 0.36;
        py = bases[0]?.y ?? root.clientHeight - 36;
        amp = 0.28;
      }

      for (let i = 0; i < count; i++) {
        const b = bases[i];
        const el = iconsRef.current[i];
        const st = states[i];
        if (!b || !el || !st) continue;
        const d = px - b.x;
        const vert = Math.max(0, 1 - Math.abs(py - b.y) / VERTICAL_REACH);
        const inf = Math.exp(-(d * d) / (2 * sigma * sigma)) * amp * vert;
        spring(st.s, 1 + grow * inf, cfg.stiffness, cfg.damping, dt);
        spring(st.y, -cfg.lift * inf, LIFT_K, LIFT_C, dt);
        spring(st.dx, d * DRIFT * inf, DRIFT_K, DRIFT_C, dt);
        el.style.transform = `translate3d(${st.dx.x.toFixed(2)}px,${st.y.x.toFixed(2)}px,0) scale(${st.s.x.toFixed(3)})`;
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [staticMode, count, items]);

  const track = React.useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    if (!root) return;
    const r = root.getBoundingClientRect();
    pointerRef.current = { x: e.clientX - r.left, y: e.clientY - r.top, inside: true };
  }, []);

  const release = React.useCallback(() => {
    pointerRef.current = { x: -1e4, y: -1e4, inside: false };
    setActiveHoverIdx(null);
  }, []);

  return (
    <div
      ref={rootRef}
      className={cn('pointer-events-none relative select-none', className)}
      style={{ touchAction: 'pan-y' }}
      onPointerMove={track}
      onPointerDown={track}
      onPointerLeave={release}
      onPointerCancel={release}
      {...props}
    >
      <div className="flex justify-center pt-16 pb-2">
        <div
          ref={barRef}
          className="pointer-events-auto relative flex items-end justify-center gap-3 rounded-2xl border border-white/15 bg-zinc-950/85 px-4 py-2.5 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
        >
          {items.map((item, i) => {
            const [a, b] = item.tint ?? TINTS[i % TINTS.length];
            const isHovered = activeHoverIdx === i;

            return (
              <div key={item.id} className="relative flex flex-col items-center">
                {/* Rich Hover Card displaying icon title + working/purpose */}
                {tooltip && (
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        role="tooltip"
                        initial={{ opacity: 0, y: 10, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.94 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                        className="pointer-events-none absolute bottom-[calc(100%+46px)] left-1/2 z-40 w-max max-w-[230px] -translate-x-1/2 rounded-xl border border-white/15 bg-[#0B0F1A]/95 px-3.5 py-2 text-left backdrop-blur-2xl shadow-[0_14px_38px_rgba(0,0,0,0.75)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor: a,
                                boxShadow: `0 0 8px ${a}`,
                              }}
                            />
                            <span className="font-display text-xs font-bold text-white">
                              {item.label}
                            </span>
                          </div>
                          {(item.active || item.badge) && (
                            <span className="rounded-md border border-cyan-400/35 bg-cyan-500/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase text-cyan-200">
                              {item.active ? 'Active' : item.badge}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="mt-1 text-[11px] leading-snug text-zinc-300">
                            {item.description}
                          </p>
                        )}
                        {/* Bottom pointer arrow */}
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b border-r border-white/15 bg-[#0B0F1A]"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}

                <button
                  type="button"
                  ref={(el) => {
                    iconsRef.current[i] = el;
                  }}
                  aria-label={item.description ? `${item.label} — ${item.description}` : item.label}
                  onClick={() => onSelect?.(item.id)}
                  onMouseEnter={() => setActiveHoverIdx(i)}
                  onMouseLeave={() => setActiveHoverIdx((cur) => (cur === i ? null : cur))}
                  onFocus={() => {
                    focusRef.current = i;
                    setActiveHoverIdx(i);
                  }}
                  onBlur={() => {
                    if (focusRef.current === i) focusRef.current = -1;
                    setActiveHoverIdx((cur) => (cur === i ? null : cur));
                  }}
                  className={cn(
                    'relative grid h-11 w-11 shrink-0 origin-bottom place-items-center rounded-xl cursor-pointer text-zinc-950 transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300',
                    item.active && 'ring-2 ring-white/85'
                  )}
                  style={{
                    backgroundImage: `linear-gradient(140deg, ${a}, ${b})`,
                    boxShadow: isHovered
                      ? `0 12px 26px -4px ${a}cc, 0 0 18px ${b}80`
                      : `0 8px 20px -6px ${a}80`,
                    willChange: 'transform',
                  }}
                >
                  {item.icon}
                </button>

                {/* Active route indicator dot */}
                {item.active && (
                  <span
                    aria-hidden="true"
                    className="mt-1 h-1 w-4 rounded-full bg-cyan-300 shadow-[0_0_8px_#22d3ee]"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
