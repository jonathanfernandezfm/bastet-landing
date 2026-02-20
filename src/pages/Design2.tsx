import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useDarkMode } from '../hooks/useDarkMode';

/* ─────────────────────────────────────────────
   Utility: Intersection Observer hook
   ───────────────────────────────────────────── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ─────────────────────────────────────────────
   Utility: Animated counter
   ───────────────────────────────────────────── */
function useCounter(target: number, visible: boolean, duration = 2000) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const step = Math.max(1, Math.floor(target / (duration / 16)));
    const id = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(id); }
      else setCount(start);
    }, 16);
    return () => clearInterval(id);
  }, [visible, target, duration]);
  return count;
}

/* ─────────────────────────────────────────────
   Star field: generates random star positions
   ───────────────────────────────────────────── */
function generateStars(count: number, seed: number) {
  const stars: { x: number; y: number; size: number; delay: number; dur: number }[] = [];
  let s = seed;
  const rng = () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rng() * 100,
      y: rng() * 100,
      size: 0.5 + rng() * 2,
      delay: rng() * 5,
      dur: 2 + rng() * 4,
    });
  }
  return stars;
}

/* ─────────────────────────────────────────────
   Constellation data (golden connecting lines)
   ───────────────────────────────────────────── */
const CONSTELLATIONS = [
  { stars: [[10, 15], [18, 25], [25, 12], [32, 22], [28, 35]] },
  { stars: [[55, 10], [62, 20], [58, 30], [65, 18], [70, 28]] },
  { stars: [[80, 15], [88, 22], [82, 32], [90, 35], [85, 8]] },
  { stars: [[15, 60], [22, 70], [30, 65], [25, 78], [18, 75]] },
  { stars: [[60, 55], [68, 65], [75, 58], [72, 72], [65, 48]] },
  { stars: [[40, 35], [48, 42], [45, 50], [52, 38], [38, 45]] },
];

/* ─────────────────────────────────────────────
   CSS Keyframes (injected once)
   ───────────────────────────────────────────── */
const STYLE_ID = 'design2-keyframes';
const KEYFRAMES = `
@keyframes d2-twinkle {
  0%, 100% { opacity: 0.2; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.2); }
}
@keyframes d2-glow-pulse {
  0%, 100% { text-shadow: 0 0 20px rgba(234,179,8,0.4), 0 0 60px rgba(234,179,8,0.2); }
  50% { text-shadow: 0 0 40px rgba(234,179,8,0.8), 0 0 100px rgba(234,179,8,0.4), 0 0 150px rgba(234,179,8,0.2); }
}
@keyframes d2-cta-pulse {
  0%, 100% { box-shadow: 0 0 10px rgba(234,179,8,0.3), 0 0 30px rgba(234,179,8,0.15); }
  50% { box-shadow: 0 0 20px rgba(234,179,8,0.6), 0 0 50px rgba(234,179,8,0.3), 0 0 80px rgba(234,179,8,0.15); }
}
@keyframes d2-orbit {
  from { transform: rotate(0deg) translateX(var(--orbit-r, 60px)) rotate(0deg); }
  to   { transform: rotate(360deg) translateX(var(--orbit-r, 60px)) rotate(-360deg); }
}
@keyframes d2-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
@keyframes d2-draw-line {
  from { stroke-dashoffset: 1000; }
  to   { stroke-dashoffset: 0; }
}
@keyframes d2-constellation-fade {
  from { opacity: 0; }
  to   { opacity: 0.6; }
}
@keyframes d2-rotate-slow {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
@keyframes d2-shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes d2-reveal-up {
  from { opacity: 0; transform: translateY(40px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes d2-star-shoot {
  0% { transform: translateX(0) translateY(0); opacity: 1; }
  100% { transform: translateX(300px) translateY(300px); opacity: 0; }
}
@keyframes d2-count-glow {
  0%, 100% { text-shadow: 0 0 8px rgba(234,179,8,0.3); }
  50% { text-shadow: 0 0 20px rgba(234,179,8,0.6); }
}
@keyframes d2-portal-ring {
  0%, 100% { transform: scale(1); opacity: 0.4; }
  50% { transform: scale(1.08); opacity: 0.7; }
}
@keyframes d2-sun-ray {
  0%, 100% { opacity: 0.15; }
  50% { opacity: 0.35; }
}
@keyframes d2-light-twinkle {
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50% { opacity: 0.8; transform: scale(1.1); }
}
`;

function injectKeyframes() {
  if (typeof document === 'undefined') return;
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = KEYFRAMES;
    document.head.appendChild(style);
  }
}

/* ─────────────────────────────────────────────
   Star Field Background Component
   ───────────────────────────────────────────── */
function StarField({ isDark }: { isDark: boolean }) {
  const layerA = useMemo(() => generateStars(80, 42), []);
  const layerB = useMemo(() => generateStars(50, 137), []);
  const layerC = useMemo(() => generateStars(30, 271), []);

  if (!isDark) return <LightBackground />;

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {/* Deep background gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 0%, #1a1040 0%, #0d0d14 50%, #050510 100%)',
        }}
      />

      {/* Star layers */}
      {[layerA, layerB, layerC].map((layer, li) => (
        <div key={li} className="absolute inset-0">
          {layer.map((s, i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: `${s.size * (1 - li * 0.2)}px`,
                height: `${s.size * (1 - li * 0.2)}px`,
                background: li === 0
                  ? 'radial-gradient(circle, rgba(255,255,255,0.9), rgba(200,200,255,0.3))'
                  : li === 1
                    ? 'radial-gradient(circle, rgba(234,179,8,0.8), rgba(234,179,8,0.2))'
                    : 'radial-gradient(circle, rgba(180,200,255,0.7), rgba(100,150,255,0.2))',
                animation: `d2-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
              }}
            />
          ))}
        </div>
      ))}

      {/* Constellation lines */}
      <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.6 }}>
        {CONSTELLATIONS.map((c, ci) => (
          <g key={ci}>
            {c.stars.map((star, si) => {
              if (si === 0) return null;
              const prev = c.stars[si - 1];
              return (
                <line
                  key={si}
                  x1={`${prev[0]}%`}
                  y1={`${prev[1]}%`}
                  x2={`${star[0]}%`}
                  y2={`${star[1]}%`}
                  stroke="rgba(234,179,8,0.25)"
                  strokeWidth="0.5"
                  strokeDasharray="1000"
                  style={{
                    animation: `d2-draw-line 3s ease-out ${ci * 0.5}s forwards`,
                    strokeDashoffset: 1000,
                  }}
                />
              );
            })}
            {c.stars.map((star, si) => (
              <circle
                key={`dot-${si}`}
                cx={`${star[0]}%`}
                cy={`${star[1]}%`}
                r="2"
                fill="rgba(234,179,8,0.5)"
                style={{ animation: `d2-twinkle ${2 + si * 0.3}s ease-in-out ${si * 0.5}s infinite` }}
              />
            ))}
          </g>
        ))}
      </svg>

      {/* Nebula overlays */}
      <div
        className="absolute rounded-full"
        style={{
          width: '600px',
          height: '600px',
          top: '-100px',
          right: '-150px',
          background: 'radial-gradient(circle, rgba(100,50,150,0.15) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: '500px',
          height: '500px',
          bottom: '10%',
          left: '-100px',
          background: 'radial-gradient(circle, rgba(30,60,120,0.15) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────
   Light mode: Sunny Observatory Background
   ───────────────────────────────────────────── */
function LightBackground() {
  const sparkles = useMemo(() => generateStars(40, 999), []);
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #fefce8 0%, #fdf8f0 30%, #f5ead6 60%, #e8d5b0 100%)',
        }}
      />
      {/* Golden sun rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <div
          key={deg}
          className="absolute"
          style={{
            top: '-20%',
            left: '50%',
            width: '2px',
            height: '140%',
            background: 'linear-gradient(180deg, rgba(234,179,8,0.3) 0%, transparent 60%)',
            transform: `rotate(${deg}deg)`,
            transformOrigin: 'top center',
            animation: `d2-sun-ray ${3 + (deg % 3)}s ease-in-out ${deg * 0.01}s infinite`,
          }}
        />
      ))}
      {/* Golden sparkles */}
      {sparkles.map((s, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            background: 'radial-gradient(circle, rgba(234,179,8,0.6), rgba(202,138,4,0.1))',
            animation: `d2-light-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
          }}
        />
      ))}
      {/* Warm sun glow */}
      <div
        className="absolute rounded-full"
        style={{
          width: '700px',
          height: '700px',
          top: '-350px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'radial-gradient(circle, rgba(234,179,8,0.15) 0%, rgba(250,204,21,0.05) 50%, transparent 70%)',
        }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────
   Section reveal wrapper
   ───────────────────────────────────────────── */
function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, visible } = useInView(0.1);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(40px)',
        transition: `opacity 0.8s ease ${delay}s, transform 0.8s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Navigation
   ───────────────────────────────────────────── */
function Navigation({ isDark, toggle }: { isDark: boolean; toggle: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navBg = scrolled
    ? isDark
      ? 'rgba(13,13,20,0.92)'
      : 'rgba(253,248,240,0.95)'
    : 'transparent';

  const navLinks = [
    { href: '/1', label: 'Design 1' },
    { href: '/2', label: 'Design 2' },
    { href: '/3', label: 'Design 3' },
    { href: '/4', label: 'Design 4' },
    { href: '/5', label: 'Design 5' },
  ];

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: navBg,
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled
          ? `1px solid ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(234,179,8,0.25)'}`
          : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <a
            href="/2"
            className="font-display text-lg sm:text-xl tracking-widest"
            style={{
              color: isDark ? '#eab308' : '#a16207',
              textShadow: isDark ? '0 0 15px rgba(234,179,8,0.3)' : 'none',
            }}
          >
            BASTET
          </a>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm tracking-wider transition-colors duration-300 font-body"
                style={{
                  color: isDark ? '#a0a0a9' : '#6e5124',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#eab308')}
                onMouseLeave={(e) => (e.currentTarget.style.color = isDark ? '#a0a0a9' : '#6e5124')}
              >
                {link.label}
              </a>
            ))}
            {/* Dark mode toggle */}
            <button
              onClick={toggle}
              className="relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
              style={{
                background: isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.1)',
                border: `1px solid ${isDark ? 'rgba(234,179,8,0.2)' : 'rgba(161,98,7,0.2)'}`,
              }}
              aria-label="Toggle dark mode"
            >
              {isDark ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a16207" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-3">
            <button
              onClick={toggle}
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{
                background: isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.1)',
              }}
              aria-label="Toggle dark mode"
            >
              {isDark ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a16207" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
              )}
            </button>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-9 h-9 flex items-center justify-center"
              aria-label="Toggle menu"
            >
              <div className="flex flex-col gap-1.5">
                <span
                  className="block w-5 h-0.5 rounded transition-all duration-300"
                  style={{
                    background: isDark ? '#eab308' : '#a16207',
                    transform: menuOpen ? 'rotate(45deg) translateY(4px)' : 'none',
                  }}
                />
                <span
                  className="block w-5 h-0.5 rounded transition-all duration-300"
                  style={{
                    background: isDark ? '#eab308' : '#a16207',
                    opacity: menuOpen ? 0 : 1,
                  }}
                />
                <span
                  className="block w-5 h-0.5 rounded transition-all duration-300"
                  style={{
                    background: isDark ? '#eab308' : '#a16207',
                    transform: menuOpen ? 'rotate(-45deg) translateY(-4px)' : 'none',
                  }}
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className="md:hidden overflow-hidden transition-all duration-500"
        style={{
          maxHeight: menuOpen ? '300px' : '0',
          background: isDark ? 'rgba(13,13,20,0.98)' : 'rgba(253,248,240,0.98)',
        }}
      >
        <div className="px-4 py-4 flex flex-col gap-3">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm tracking-wider font-body py-2"
              style={{ color: isDark ? '#a0a0a9' : '#6e5124' }}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

/* ─────────────────────────────────────────────
   Hero Section
   ───────────────────────────────────────────── */
function HeroSection({ isDark }: { isDark: boolean }) {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Parallax rotating star map */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ transform: `translateY(${scrollY * 0.3}px)` }}
      >
        <div
          className="relative"
          style={{
            width: '700px',
            height: '700px',
            animation: 'd2-rotate-slow 120s linear infinite',
          }}
        >
          {/* Orbital rings */}
          {[200, 280, 350].map((r, i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: `${r}px`,
                height: `${r}px`,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                border: `1px solid ${isDark ? `rgba(234,179,8,${0.08 + i * 0.04})` : `rgba(161,98,7,${0.1 + i * 0.05})`}`,
              }}
            />
          ))}
          {/* Star points on the map */}
          {generateStars(20, 555).map((s, i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                left: `${20 + s.x * 0.6}%`,
                top: `${20 + s.y * 0.6}%`,
                width: `${s.size + 1}px`,
                height: `${s.size + 1}px`,
                background: isDark
                  ? 'radial-gradient(circle, rgba(234,179,8,0.6), transparent)'
                  : 'radial-gradient(circle, rgba(161,98,7,0.4), transparent)',
                animation: `d2-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
              }}
            />
          ))}
          {/* Golden connecting lines */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 700 700">
            {[[150, 200, 300, 180], [400, 150, 500, 300], [250, 400, 450, 500], [180, 350, 350, 300], [500, 200, 550, 400]].map(
              ([x1, y1, x2, y2], i) => (
                <line
                  key={i}
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke={isDark ? 'rgba(234,179,8,0.2)' : 'rgba(161,98,7,0.15)'}
                  strokeWidth="0.8"
                  strokeDasharray="1000"
                  style={{ animation: `d2-draw-line 4s ease-out ${i * 0.4}s forwards`, strokeDashoffset: 1000 }}
                />
              ),
            )}
          </svg>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto" style={{ transform: `translateY(${scrollY * -0.15}px)` }}>
        {/* Celestial ornament */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="h-px w-16 sm:w-24" style={{ background: `linear-gradient(90deg, transparent, ${isDark ? '#eab308' : '#a16207'})` }} />
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="3" fill={isDark ? '#eab308' : '#a16207'} opacity="0.6" />
            <circle cx="12" cy="12" r="6" stroke={isDark ? '#eab308' : '#a16207'} strokeWidth="0.5" opacity="0.4" />
            <circle cx="12" cy="12" r="10" stroke={isDark ? '#eab308' : '#a16207'} strokeWidth="0.3" opacity="0.2" />
          </svg>
          <div className="h-px w-16 sm:w-24" style={{ background: `linear-gradient(270deg, transparent, ${isDark ? '#eab308' : '#a16207'})` }} />
        </div>

        <h1
          className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-[0.2em] mb-6"
          style={{
            color: isDark ? '#fef9c3' : '#854d0e',
            animation: 'd2-glow-pulse 4s ease-in-out infinite',
            lineHeight: 1.1,
          }}
        >
          BASTET
          <br />
          <span className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-[0.35em]">FIGURES</span>
        </h1>

        <p
          className="font-accent text-lg sm:text-xl md:text-2xl mb-4 italic"
          style={{ color: isDark ? '#fde047' : '#a16207' }}
        >
          Where Mythology Meets the Cosmos
        </p>
        <p
          className="font-body text-sm sm:text-base max-w-2xl mx-auto mb-10 leading-relaxed"
          style={{ color: isDark ? '#a0a0a9' : '#6e5124' }}
        >
          Premium 3D sculpts of divine figures, delivered monthly. Each creation is a constellation
          of artistry and precision, ready for your resin printer to bring to life.
        </p>

        {/* CTA */}
        <a
          href="#pricing"
          className="inline-block font-display text-sm sm:text-base tracking-[0.25em] px-10 py-4 rounded-full transition-all duration-300"
          style={{
            color: isDark ? '#0d0d14' : '#fefce8',
            background: isDark
              ? 'linear-gradient(135deg, #eab308, #ca8a04)'
              : 'linear-gradient(135deg, #a16207, #854d0e)',
            animation: 'd2-cta-pulse 3s ease-in-out infinite',
          }}
        >
          EXPLORE THE COSMOS
        </a>

        {/* Scroll indicator */}
        <div className="mt-16 flex flex-col items-center gap-2" style={{ animation: 'd2-float 3s ease-in-out infinite' }}>
          <span className="text-xs tracking-[0.3em] font-body" style={{ color: isDark ? '#78788a' : '#b08640' }}>
            SCROLL
          </span>
          <svg width="16" height="24" viewBox="0 0 16 24" fill="none">
            <rect x="1" y="1" width="14" height="22" rx="7" stroke={isDark ? '#78788a' : '#b08640'} strokeWidth="1" />
            <circle cx="8" cy="8" r="2" fill={isDark ? '#eab308' : '#a16207'}>
              <animate attributeName="cy" values="8;16;8" dur="2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   About Section — "Crafted by the Stars"
   ───────────────────────────────────────────── */
function AboutSection({ isDark }: { isDark: boolean }) {
  const steps = [
    { title: 'Concept', desc: 'Each sculpt begins as a mythological vision, researched across cultures and cosmologies.', icon: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5' },
    { title: 'Sculpting', desc: 'Digital artistry transforms concepts into high-poly masterpieces with stylized realism.', icon: 'M12 19l7-7 3 3-7 7-3-3z M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z M2 2l7.586 7.586' },
    { title: 'Refinement', desc: 'Multiple versions and variations ensure every angle tells a story of divine craftsmanship.', icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z' },
    { title: 'Delivery', desc: 'Pre-supported STL files arrive monthly, optimized for flawless resin printing.', icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4' },
  ];

  return (
    <section className="relative py-24 sm:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center mb-16 sm:mb-20">
            <h2
              className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] mb-4"
              style={{ color: isDark ? '#fef9c3' : '#854d0e' }}
            >
              CRAFTED BY THE STARS
            </h2>
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="h-px w-12" style={{ background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)' }} />
              <svg width="8" height="8" viewBox="0 0 8 8">
                <path d="M4 0L5 3H8L5.5 5L6.5 8L4 6L1.5 8L2.5 5L0 3H3L4 0Z" fill={isDark ? '#eab308' : '#a16207'} />
              </svg>
              <div className="h-px w-12" style={{ background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)' }} />
            </div>
            <p
              className="font-body text-sm sm:text-base max-w-2xl mx-auto"
              style={{ color: isDark ? '#a0a0a9' : '#6e5124' }}
            >
              Our celestial process transforms ancient mythology into tangible works of art.
              Every sculpt is a journey through the cosmos of creativity.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {steps.map((step, i) => (
            <Reveal key={i} delay={i * 0.15}>
              <div
                className="relative p-6 sm:p-8 rounded-2xl text-center group"
                style={{
                  background: isDark
                    ? 'linear-gradient(135deg, rgba(26,26,36,0.8), rgba(13,13,20,0.8))'
                    : 'linear-gradient(135deg, rgba(255,255,255,0.8), rgba(253,248,240,0.8))',
                  border: `1px solid ${isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.12)'}`,
                  backdropFilter: 'blur(10px)',
                }}
              >
                {/* Orbit container */}
                <div className="relative w-24 h-24 mx-auto mb-6">
                  {/* Center icon */}
                  <div
                    className="absolute inset-0 m-auto w-12 h-12 rounded-full flex items-center justify-center"
                    style={{
                      background: isDark
                        ? 'radial-gradient(circle, rgba(234,179,8,0.15), rgba(234,179,8,0.05))'
                        : 'radial-gradient(circle, rgba(161,98,7,0.1), rgba(161,98,7,0.03))',
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDark ? '#eab308' : '#a16207'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d={step.icon} />
                    </svg>
                  </div>
                  {/* Orbit ring */}
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      border: `1px dashed ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.15)'}`,
                    }}
                  />
                  {/* Orbiting dot */}
                  <div
                    className="absolute"
                    style={{
                      top: '50%',
                      left: '50%',
                      width: '6px',
                      height: '6px',
                      marginLeft: '-3px',
                      marginTop: '-3px',
                      ['--orbit-r' as string]: '48px',
                      animation: `d2-orbit ${8 + i * 2}s linear infinite`,
                    }}
                  >
                    <div
                      className="w-full h-full rounded-full"
                      style={{ background: isDark ? '#eab308' : '#a16207' }}
                    />
                  </div>
                </div>

                <div
                  className="font-display text-xs tracking-[0.2em] mb-1"
                  style={{ color: isDark ? '#eab308' : '#a16207' }}
                >
                  PHASE {String(i + 1).padStart(2, '0')}
                </div>
                <h3
                  className="font-display text-lg tracking-wider mb-3"
                  style={{ color: isDark ? '#fef9c3' : '#854d0e' }}
                >
                  {step.title}
                </h3>
                <p
                  className="font-body text-sm leading-relaxed"
                  style={{ color: isDark ? '#78788a' : '#8e6a2f' }}
                >
                  {step.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   Sculpt Showcase
   ───────────────────────────────────────────── */
function ShowcaseSection({ isDark }: { isDark: boolean }) {
  const sculpts = [
    { name: 'Anubis — Guardian of the Threshold', tag: 'Egyptian', gradient: 'linear-gradient(135deg, #1a1040, #2d1b69, #0d0d14)' },
    { name: 'Athena — Wisdom Ascendant', tag: 'Greek', gradient: 'linear-gradient(135deg, #0d2818, #1a4030, #0d0d14)' },
    { name: 'Freya — Valkyrie\'s Light', tag: 'Norse', gradient: 'linear-gradient(135deg, #2d1a1a, #401a30, #0d0d14)' },
    { name: 'Bastet — The Celestial Feline', tag: 'Egyptian', gradient: 'linear-gradient(135deg, #1a1a30, #0d2040, #0d0d14)' },
    { name: 'Susanoo — Storm Sovereign', tag: 'Japanese', gradient: 'linear-gradient(135deg, #1a2830, #0d1a30, #0d0d14)' },
    { name: 'Morrigan — Phantom Queen', tag: 'Celtic', gradient: 'linear-gradient(135deg, #200d20, #301030, #0d0d14)' },
  ];

  const lightGradients = [
    'linear-gradient(135deg, #fef9c3, #e8d5b0, #fdf8f0)',
    'linear-gradient(135deg, #f0fdf4, #d5e8d0, #fdf8f0)',
    'linear-gradient(135deg, #fef2f2, #e8d0d5, #fdf8f0)',
    'linear-gradient(135deg, #eff6ff, #d0d5e8, #fdf8f0)',
    'linear-gradient(135deg, #f0f9ff, #d0e0e8, #fdf8f0)',
    'linear-gradient(135deg, #fdf4ff, #e0d0e8, #fdf8f0)',
  ];

  return (
    <section className="relative py-24 sm:py-32 px-4">
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <div className="text-center mb-16">
            <h2
              className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] mb-4"
              style={{ color: isDark ? '#fef9c3' : '#854d0e' }}
            >
              CELESTIAL COLLECTION
            </h2>
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="h-px w-12" style={{ background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)' }} />
              <div className="w-2 h-2 rounded-full" style={{ background: isDark ? '#eab308' : '#a16207' }} />
              <div className="h-px w-12" style={{ background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)' }} />
            </div>
            <p
              className="font-body text-sm sm:text-base max-w-xl mx-auto"
              style={{ color: isDark ? '#a0a0a9' : '#6e5124' }}
            >
              Each month, a new pantheon of figures emerges from the stellar forge.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {sculpts.map((sculpt, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div
                className="relative group rounded-2xl overflow-hidden cursor-pointer transition-transform duration-500 hover:scale-[1.03]"
                style={{
                  border: `1px solid ${isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.12)'}`,
                }}
              >
                {/* Card glow */}
                <div
                  className="absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: isDark
                      ? 'linear-gradient(135deg, rgba(234,179,8,0.15), transparent, rgba(234,179,8,0.1))'
                      : 'linear-gradient(135deg, rgba(161,98,7,0.1), transparent, rgba(161,98,7,0.08))',
                    zIndex: 1,
                  }}
                />

                {/* Image placeholder with star field */}
                <div
                  className="relative h-64 sm:h-72"
                  style={{ background: isDark ? sculpt.gradient : lightGradients[i] }}
                >
                  {/* Mini stars in card */}
                  {generateStars(12, 100 + i * 50).map((s, si) => (
                    <div
                      key={si}
                      className="absolute rounded-full"
                      style={{
                        left: `${s.x}%`,
                        top: `${s.y}%`,
                        width: `${s.size * 0.8}px`,
                        height: `${s.size * 0.8}px`,
                        background: isDark
                          ? 'radial-gradient(circle, rgba(255,255,255,0.5), transparent)'
                          : 'radial-gradient(circle, rgba(161,98,7,0.3), transparent)',
                        animation: `d2-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
                      }}
                    />
                  ))}
                  {/* Placeholder silhouette hint */}
                  <div
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ opacity: 0.15 }}
                  >
                    <svg width="80" height="80" viewBox="0 0 24 24" fill={isDark ? '#eab308' : '#a16207'}>
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                    </svg>
                  </div>
                  {/* Tag */}
                  <div className="absolute top-4 left-4 z-10">
                    <span
                      className="font-body text-xs tracking-wider px-3 py-1 rounded-full"
                      style={{
                        background: isDark ? 'rgba(13,13,20,0.8)' : 'rgba(255,255,255,0.8)',
                        color: isDark ? '#eab308' : '#a16207',
                        border: `1px solid ${isDark ? 'rgba(234,179,8,0.2)' : 'rgba(161,98,7,0.2)'}`,
                        backdropFilter: 'blur(4px)',
                      }}
                    >
                      {sculpt.tag}
                    </span>
                  </div>
                </div>

                {/* Card content */}
                <div
                  className="p-5"
                  style={{
                    background: isDark
                      ? 'linear-gradient(180deg, rgba(26,26,36,0.9), rgba(13,13,20,0.95))'
                      : 'linear-gradient(180deg, rgba(255,255,255,0.95), rgba(253,248,240,0.95))',
                  }}
                >
                  <h3
                    className="font-display text-sm tracking-wider"
                    style={{ color: isDark ? '#fef9c3' : '#854d0e' }}
                  >
                    {sculpt.name}
                  </h3>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   Pricing Section — Celestial Portals
   ───────────────────────────────────────────── */
function PricingSection({ isDark }: { isDark: boolean }) {
  const tiers = [
    {
      name: 'Stargazer',
      price: 10,
      features: ['3 STL files per month', 'Base versions', 'Community Discord access', 'Monthly newsletter'],
      accent: isDark ? '#a0a0a9' : '#8e6a2f',
      ring: isDark ? 'rgba(160,160,169,0.15)' : 'rgba(142,106,47,0.12)',
      glow: isDark ? 'rgba(160,160,169,0.1)' : 'rgba(142,106,47,0.08)',
    },
    {
      name: 'Oracle',
      price: 20,
      features: ['8 STL files per month', 'Pre-supported files', 'Multiple variants', 'Early access previews', 'Voting on upcoming sculpts'],
      accent: isDark ? '#eab308' : '#a16207',
      ring: isDark ? 'rgba(234,179,8,0.2)' : 'rgba(161,98,7,0.15)',
      glow: isDark ? 'rgba(234,179,8,0.12)' : 'rgba(161,98,7,0.1)',
      featured: true,
    },
    {
      name: 'Constellation Master',
      price: 35,
      features: ['All STL files per month', 'Pre-supported files', 'Exclusive sculpts', 'Commercial license', 'Behind-the-scenes content', 'Request priority'],
      accent: isDark ? '#fde047' : '#854d0e',
      ring: isDark ? 'rgba(253,224,71,0.2)' : 'rgba(133,77,14,0.15)',
      glow: isDark ? 'rgba(253,224,71,0.12)' : 'rgba(133,77,14,0.1)',
    },
  ];

  return (
    <section id="pricing" className="relative py-24 sm:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center mb-16">
            <h2
              className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] mb-4"
              style={{ color: isDark ? '#fef9c3' : '#854d0e' }}
            >
              CHOOSE YOUR ORBIT
            </h2>
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="h-px w-12" style={{ background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)' }} />
              <svg width="12" height="12" viewBox="0 0 12 12">
                <circle cx="6" cy="6" r="2" fill={isDark ? '#eab308' : '#a16207'} />
                <circle cx="6" cy="6" r="5" stroke={isDark ? '#eab308' : '#a16207'} strokeWidth="0.5" fill="none" opacity="0.4" />
              </svg>
              <div className="h-px w-12" style={{ background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)' }} />
            </div>
            <p
              className="font-body text-sm sm:text-base max-w-xl mx-auto"
              style={{ color: isDark ? '#a0a0a9' : '#6e5124' }}
            >
              Each tier opens a portal to a new realm of mythological 3D artistry.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-start">
          {tiers.map((tier, i) => (
            <Reveal key={i} delay={i * 0.15}>
              <div
                className="relative rounded-2xl overflow-hidden transition-transform duration-500 hover:scale-[1.03]"
                style={{
                  background: isDark
                    ? 'linear-gradient(180deg, rgba(26,26,36,0.9), rgba(13,13,20,0.95))'
                    : 'linear-gradient(180deg, rgba(255,255,255,0.95), rgba(253,248,240,0.95))',
                  border: `1px solid ${tier.ring}`,
                  backdropFilter: 'blur(10px)',
                }}
              >
                {/* Portal ring animation at top */}
                <div className="relative h-40 flex items-center justify-center overflow-hidden">
                  {/* Background nebula */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: isDark
                        ? `radial-gradient(ellipse at 50% 100%, ${tier.glow} 0%, transparent 70%)`
                        : `radial-gradient(ellipse at 50% 100%, ${tier.glow} 0%, transparent 70%)`,
                    }}
                  />
                  {/* Concentric rings */}
                  {[32, 48, 64].map((r, ri) => (
                    <div
                      key={ri}
                      className="absolute rounded-full"
                      style={{
                        width: `${r}px`,
                        height: `${r}px`,
                        border: `1px solid ${tier.accent}`,
                        opacity: 0.15 + ri * 0.1,
                        animation: `d2-portal-ring ${3 + ri}s ease-in-out ${ri * 0.5}s infinite`,
                      }}
                    />
                  ))}
                  {/* Center star */}
                  <div
                    className="relative w-4 h-4 rounded-full"
                    style={{
                      background: tier.accent,
                      boxShadow: `0 0 15px ${tier.accent}, 0 0 30px ${tier.glow}`,
                    }}
                  />
                  {/* Mini stars */}
                  {generateStars(8, 200 + i * 100).map((s, si) => (
                    <div
                      key={si}
                      className="absolute rounded-full"
                      style={{
                        left: `${s.x}%`,
                        top: `${s.y}%`,
                        width: '1.5px',
                        height: '1.5px',
                        background: tier.accent,
                        opacity: 0.4,
                        animation: `d2-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
                      }}
                    />
                  ))}
                  {/* Featured badge */}
                  {tier.featured && (
                    <div
                      className="absolute top-3 right-3 font-body text-xs tracking-wider px-3 py-1 rounded-full"
                      style={{
                        background: isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.1)',
                        color: tier.accent,
                        border: `1px solid ${tier.ring}`,
                      }}
                    >
                      POPULAR
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6 sm:p-8">
                  <h3
                    className="font-display text-xl tracking-wider mb-2"
                    style={{ color: tier.accent }}
                  >
                    {tier.name}
                  </h3>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span
                      className="font-display text-4xl"
                      style={{
                        color: isDark ? '#fef9c3' : '#854d0e',
                        animation: 'd2-count-glow 3s ease-in-out infinite',
                      }}
                    >
                      ${tier.price}
                    </span>
                    <span className="font-body text-sm" style={{ color: isDark ? '#78788a' : '#b08640' }}>
                      /month
                    </span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {tier.features.map((f, fi) => (
                      <li key={fi} className="flex items-start gap-3">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mt-0.5 shrink-0">
                          <path d="M8 1L9.5 5.5H14L10.5 8.5L12 13L8 10L4 13L5.5 8.5L2 5.5H6.5L8 1Z" fill={tier.accent} opacity="0.6" />
                        </svg>
                        <span
                          className="font-body text-sm"
                          style={{ color: isDark ? '#a0a0a9' : '#6e5124' }}
                        >
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <button
                    className="w-full py-3 rounded-full font-display text-sm tracking-[0.2em] transition-all duration-300"
                    style={{
                      background: tier.featured
                        ? `linear-gradient(135deg, ${tier.accent}, ${isDark ? '#ca8a04' : '#6e5124'})`
                        : 'transparent',
                      color: tier.featured
                        ? (isDark ? '#0d0d14' : '#fefce8')
                        : tier.accent,
                      border: tier.featured
                        ? 'none'
                        : `1px solid ${tier.ring}`,
                      boxShadow: tier.featured
                        ? `0 0 20px ${tier.glow}`
                        : 'none',
                    }}
                  >
                    JOIN NOW
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   Timeline / Roadmap — Constellation Map
   ───────────────────────────────────────────── */
function TimelineSection({ isDark }: { isDark: boolean }) {
  const months = [
    { month: 'March 2026', title: 'The Egyptian Pantheon', desc: 'Ra, Isis, and Horus join the collection with dynamic poses and ornate detail.' },
    { month: 'April 2026', title: 'Greek Legends', desc: 'Zeus, Poseidon, and Hades bring Olympian grandeur to your printer.' },
    { month: 'May 2026', title: 'Norse Mythology', desc: 'Thor, Odin, and Loki emerge from Asgard with dramatic battle stances.' },
    { month: 'June 2026', title: 'Japanese Kami', desc: 'Amaterasu, Tsukuyomi, and Raijin in stunning stylized realism.' },
    { month: 'July 2026', title: 'Celtic Spirits', desc: 'The Morrigan, Cernunnos, and Brigid with intricate knotwork details.' },
  ];

  return (
    <section className="relative py-24 sm:py-32 px-4">
      <div className="max-w-4xl mx-auto">
        <Reveal>
          <div className="text-center mb-16">
            <h2
              className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] mb-4"
              style={{ color: isDark ? '#fef9c3' : '#854d0e' }}
            >
              STAR CHART
            </h2>
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="h-px w-12" style={{ background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)' }} />
              <svg width="8" height="8" viewBox="0 0 8 8">
                <circle cx="4" cy="4" r="3" fill="none" stroke={isDark ? '#eab308' : '#a16207'} strokeWidth="0.5" />
                <circle cx="4" cy="4" r="1" fill={isDark ? '#eab308' : '#a16207'} />
              </svg>
              <div className="h-px w-12" style={{ background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)' }} />
            </div>
            <p
              className="font-body text-sm sm:text-base max-w-xl mx-auto"
              style={{ color: isDark ? '#a0a0a9' : '#6e5124' }}
            >
              Navigate the upcoming celestial releases mapped across the cosmos.
            </p>
          </div>
        </Reveal>

        {/* Timeline */}
        <div className="relative">
          {/* Central constellation line */}
          <div
            className="absolute left-6 sm:left-1/2 top-0 bottom-0 w-px"
            style={{
              background: isDark
                ? 'linear-gradient(180deg, rgba(234,179,8,0.3), rgba(234,179,8,0.1), rgba(234,179,8,0.3))'
                : 'linear-gradient(180deg, rgba(161,98,7,0.2), rgba(161,98,7,0.08), rgba(161,98,7,0.2))',
            }}
          />

          {months.map((item, i) => {
            const isLeft = i % 2 === 0;
            return (
              <Reveal key={i} delay={i * 0.12}>
                <div className={`relative flex items-center mb-12 last:mb-0 ${isLeft ? 'sm:flex-row' : 'sm:flex-row-reverse'}`}>
                  {/* Star node */}
                  <div
                    className="absolute left-6 sm:left-1/2 w-4 h-4 rounded-full -translate-x-1/2 z-10"
                    style={{
                      background: isDark ? '#eab308' : '#a16207',
                      boxShadow: `0 0 10px ${isDark ? 'rgba(234,179,8,0.4)' : 'rgba(161,98,7,0.3)'}`,
                    }}
                  />
                  {/* Connecting dots */}
                  {[1, 2, 3].map((d) => (
                    <div
                      key={d}
                      className="absolute hidden sm:block w-1 h-1 rounded-full"
                      style={{
                        left: isLeft ? `calc(50% - ${d * 20}px)` : `calc(50% + ${d * 20}px)`,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.2)',
                        animation: `d2-twinkle ${2 + d * 0.5}s ease-in-out ${d * 0.3}s infinite`,
                      }}
                    />
                  ))}

                  {/* Content card */}
                  <div
                    className={`ml-14 sm:ml-0 ${isLeft ? 'sm:mr-auto sm:pr-16 sm:w-1/2' : 'sm:ml-auto sm:pl-16 sm:w-1/2'}`}
                  >
                    <div
                      className="p-5 sm:p-6 rounded-xl"
                      style={{
                        background: isDark
                          ? 'linear-gradient(135deg, rgba(26,26,36,0.7), rgba(13,13,20,0.7))'
                          : 'linear-gradient(135deg, rgba(255,255,255,0.8), rgba(253,248,240,0.8))',
                        border: `1px solid ${isDark ? 'rgba(234,179,8,0.08)' : 'rgba(161,98,7,0.1)'}`,
                        backdropFilter: 'blur(8px)',
                      }}
                    >
                      <span
                        className="font-body text-xs tracking-[0.2em] uppercase"
                        style={{ color: isDark ? '#eab308' : '#a16207' }}
                      >
                        {item.month}
                      </span>
                      <h3
                        className="font-display text-base sm:text-lg tracking-wider mt-2 mb-2"
                        style={{ color: isDark ? '#fef9c3' : '#854d0e' }}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="font-body text-sm leading-relaxed"
                        style={{ color: isDark ? '#78788a' : '#8e6a2f' }}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   Community Stats Section
   ───────────────────────────────────────────── */
function CommunitySection({ isDark }: { isDark: boolean }) {
  const { ref, visible } = useInView(0.2);
  const stats = [
    { label: 'Subscribers', target: 2847, suffix: '+' },
    { label: 'Sculpts Released', target: 156, suffix: '' },
    { label: 'Happy Printers', target: 4200, suffix: '+' },
    { label: '5-Star Reviews', target: 890, suffix: '' },
  ];

  return (
    <section className="relative py-24 sm:py-32 px-4" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center mb-16">
            <h2
              className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] mb-4"
              style={{ color: isDark ? '#fef9c3' : '#854d0e' }}
            >
              A GROWING UNIVERSE
            </h2>
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="h-px w-12" style={{ background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)' }} />
              <div className="w-2 h-2 rotate-45" style={{ background: isDark ? '#eab308' : '#a16207' }} />
              <div className="h-px w-12" style={{ background: isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)' }} />
            </div>
            <p
              className="font-body text-sm sm:text-base max-w-xl mx-auto"
              style={{ color: isDark ? '#a0a0a9' : '#6e5124' }}
            >
              Join thousands of creators who trust Bastet Figures for their mythological printing needs.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {stats.map((stat, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <StatCard stat={stat} isDark={isDark} visible={visible} index={i} />
            </Reveal>
          ))}
        </div>

        {/* Testimonial strip */}
        <Reveal delay={0.3}>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { text: 'The detail on these sculpts is absolutely unreal. My Anubis came out stunning on the first print.', author: 'PrintMaster_42' },
              { text: 'Best Patreon subscription I have. The pre-supported files save me hours of prep work.', author: 'ResinQueen' },
              { text: 'Each month feels like unwrapping a gift from the gods. Cannot recommend enough!', author: 'MythPrinter3D' },
            ].map((t, i) => (
              <div
                key={i}
                className="p-5 sm:p-6 rounded-xl"
                style={{
                  background: isDark
                    ? 'linear-gradient(135deg, rgba(26,26,36,0.6), rgba(13,13,20,0.6))'
                    : 'linear-gradient(135deg, rgba(255,255,255,0.7), rgba(253,248,240,0.7))',
                  border: `1px solid ${isDark ? 'rgba(234,179,8,0.06)' : 'rgba(161,98,7,0.08)'}`,
                  backdropFilter: 'blur(8px)',
                }}
              >
                {/* Stars */}
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, si) => (
                    <svg key={si} width="12" height="12" viewBox="0 0 12 12">
                      <path d="M6 0.5L7.5 4H11L8 6.5L9.2 10L6 7.8L2.8 10L4 6.5L1 4H4.5L6 0.5Z" fill={isDark ? '#eab308' : '#a16207'} />
                    </svg>
                  ))}
                </div>
                <p
                  className="font-body text-sm italic mb-3 leading-relaxed"
                  style={{ color: isDark ? '#a0a0a9' : '#6e5124' }}
                >
                  "{t.text}"
                </p>
                <p
                  className="font-body text-xs tracking-wider"
                  style={{ color: isDark ? '#eab308' : '#a16207' }}
                >
                  @{t.author}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function StatCard({
  stat,
  isDark,
  visible,
  index,
}: {
  stat: { label: string; target: number; suffix: string };
  isDark: boolean;
  visible: boolean;
  index: number;
}) {
  const count = useCounter(stat.target, visible);

  return (
    <div
      className="relative p-6 sm:p-8 rounded-2xl text-center"
      style={{
        background: isDark
          ? 'linear-gradient(135deg, rgba(26,26,36,0.7), rgba(13,13,20,0.7))'
          : 'linear-gradient(135deg, rgba(255,255,255,0.8), rgba(253,248,240,0.8))',
        border: `1px solid ${isDark ? 'rgba(234,179,8,0.08)' : 'rgba(161,98,7,0.1)'}`,
        backdropFilter: 'blur(8px)',
      }}
    >
      {/* Orbiting accent */}
      <div className="relative w-16 h-16 mx-auto mb-4">
        <div
          className="absolute inset-0 rounded-full"
          style={{ border: `1px dashed ${isDark ? 'rgba(234,179,8,0.12)' : 'rgba(161,98,7,0.1)'}` }}
        />
        <div
          className="absolute"
          style={{
            top: '50%',
            left: '50%',
            width: '4px',
            height: '4px',
            marginLeft: '-2px',
            marginTop: '-2px',
            ['--orbit-r' as string]: '32px',
            animation: `d2-orbit ${6 + index}s linear infinite`,
          }}
        >
          <div className="w-full h-full rounded-full" style={{ background: isDark ? '#eab308' : '#a16207' }} />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="font-display text-2xl sm:text-3xl"
            style={{
              color: isDark ? '#fef9c3' : '#854d0e',
              animation: visible ? 'd2-count-glow 3s ease-in-out infinite' : 'none',
            }}
          >
            {count.toLocaleString()}{stat.suffix}
          </span>
        </div>
      </div>
      <p
        className="font-body text-xs sm:text-sm tracking-wider uppercase"
        style={{ color: isDark ? '#78788a' : '#b08640' }}
      >
        {stat.label}
      </p>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Footer — Celestial Themed
   ───────────────────────────────────────────── */
function FooterSection({ isDark }: { isDark: boolean }) {
  return (
    <footer
      className="relative py-16 sm:py-20 px-4 overflow-hidden"
      style={{
        background: isDark
          ? 'linear-gradient(180deg, transparent, rgba(13,13,20,0.5))'
          : 'linear-gradient(180deg, transparent, rgba(232,213,176,0.3))',
      }}
    >
      {/* Background constellation pattern */}
      <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none">
        {[[10, 20, 30, 40], [20, 60, 50, 50], [60, 20, 80, 40], [70, 60, 90, 70], [40, 80, 60, 90]].map(
          ([x1, y1, x2, y2], i) => (
            <line
              key={i}
              x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}
              stroke={isDark ? '#eab308' : '#a16207'}
              strokeWidth="0.5"
            />
          ),
        )}
        {[[10, 20], [30, 40], [20, 60], [50, 50], [60, 20], [80, 40], [70, 60], [90, 70], [40, 80], [60, 90]].map(
          ([cx, cy], i) => (
            <circle key={i} cx={`${cx}%`} cy={`${cy}%`} r="2" fill={isDark ? '#eab308' : '#a16207'} opacity="0.3" />
          ),
        )}
      </svg>

      <div className="relative max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div>
            <h3
              className="font-display text-xl tracking-[0.2em] mb-4"
              style={{
                color: isDark ? '#eab308' : '#a16207',
                textShadow: isDark ? '0 0 10px rgba(234,179,8,0.2)' : 'none',
              }}
            >
              BASTET FIGURES
            </h3>
            <p className="font-body text-sm leading-relaxed" style={{ color: isDark ? '#78788a' : '#8e6a2f' }}>
              Bringing the divine cosmos to your printer, one celestial sculpt at a time.
              Premium mythological 3D sculpts delivered monthly.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4
              className="font-display text-sm tracking-[0.2em] mb-4"
              style={{ color: isDark ? '#fef9c3' : '#854d0e' }}
            >
              NAVIGATE
            </h4>
            <ul className="space-y-2">
              {['Collection', 'Pricing', 'About', 'FAQ', 'Contact'].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="font-body text-sm transition-colors duration-300"
                    style={{ color: isDark ? '#78788a' : '#8e6a2f' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = isDark ? '#eab308' : '#a16207')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = isDark ? '#78788a' : '#8e6a2f')}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social / Connect */}
          <div>
            <h4
              className="font-display text-sm tracking-[0.2em] mb-4"
              style={{ color: isDark ? '#fef9c3' : '#854d0e' }}
            >
              CONNECT
            </h4>
            <div className="flex gap-4">
              {/* Patreon */}
              <a
                href="#"
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
                style={{
                  border: `1px solid ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.15)'}`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.1)';
                  e.currentTarget.style.borderColor = isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.15)';
                }}
                aria-label="Patreon"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill={isDark ? '#a0a0a9' : '#8e6a2f'}>
                  <path d="M14.82 2.41c3.96 0 7.18 3.24 7.18 7.21 0 3.96-3.22 7.18-7.18 7.18-3.97 0-7.21-3.22-7.21-7.18 0-3.97 3.24-7.21 7.21-7.21M2 21.6h3.5V2.41H2V21.6z" />
                </svg>
              </a>
              {/* Instagram */}
              <a
                href="#"
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
                style={{
                  border: `1px solid ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.15)'}`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.1)';
                  e.currentTarget.style.borderColor = isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.15)';
                }}
                aria-label="Instagram"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={isDark ? '#a0a0a9' : '#8e6a2f'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="17.5" cy="6.5" r="1.5" fill={isDark ? '#a0a0a9' : '#8e6a2f'} stroke="none" />
                </svg>
              </a>
              {/* Discord */}
              <a
                href="#"
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
                style={{
                  border: `1px solid ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.15)'}`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.1)';
                  e.currentTarget.style.borderColor = isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.15)';
                }}
                aria-label="Discord"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill={isDark ? '#a0a0a9' : '#8e6a2f'}>
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
              </a>
            </div>
            <p className="font-body text-sm mt-4 leading-relaxed" style={{ color: isDark ? '#78788a' : '#8e6a2f' }}>
              Join our Discord for print tips, community showcases, and sneak peeks.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div
          className="h-px w-full mb-8"
          style={{
            background: isDark
              ? 'linear-gradient(90deg, transparent, rgba(234,179,8,0.2), transparent)'
              : 'linear-gradient(90deg, transparent, rgba(161,98,7,0.15), transparent)',
          }}
        />

        {/* Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-xs" style={{ color: isDark ? '#5a5a6e' : '#b08640' }}>
            &copy; 2026 Bastet Figures. All rights reserved.
          </p>
          <p className="font-body text-xs italic" style={{ color: isDark ? '#5a5a6e' : '#b08640' }}>
            "The cosmos is within us. We are made of star-stuff."
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────────
   Main Design2 Component
   ───────────────────────────────────────────── */
export default function Design2() {
  const { isDark, toggle } = useDarkMode();

  useEffect(() => {
    injectKeyframes();
  }, []);

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{
        color: isDark ? '#e5e5e7' : '#2e2210',
        transition: 'background-color 0.5s ease, color 0.5s ease',
      }}
    >
      <StarField isDark={isDark} />
      <div className="relative z-10">
        <Navigation isDark={isDark} toggle={toggle} />
        <HeroSection isDark={isDark} />
        <AboutSection isDark={isDark} />
        <ShowcaseSection isDark={isDark} />
        <PricingSection isDark={isDark} />
        <TimelineSection isDark={isDark} />
        <CommunitySection isDark={isDark} />
        <FooterSection isDark={isDark} />
      </div>
    </div>
  );
}
