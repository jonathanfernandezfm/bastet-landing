import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useDarkMode } from '../hooks/useDarkMode';

/* ─────────────────────────── helpers ─────────────────────────── */

function useIntersection(threshold = 0.15) {
  const [visible, setVisible] = useState<Set<string>>(new Set());
  const observer = useRef<IntersectionObserver | null>(null);

  const observe = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    if (!observer.current) {
      observer.current = new IntersectionObserver(
        (entries) => {
          setVisible((prev) => {
            const next = new Set(prev);
            entries.forEach((e) => {
              if (e.isIntersecting) next.add(e.target.getAttribute('data-id') ?? '');
            });
            return next;
          });
        },
        { threshold },
      );
    }
    observer.current.observe(el);
  }, [threshold]);

  const isVisible = useCallback((id: string) => visible.has(id), [visible]);
  return { observe, isVisible };
}

function useTypewriter(text: string, speed = 60, startDelay = 800) {
  const [displayed, setDisplayed] = useState('');
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), startDelay);
    return () => clearTimeout(t);
  }, [startDelay]);

  useEffect(() => {
    if (!started) return;
    if (displayed.length >= text.length) return;
    const t = setTimeout(() => setDisplayed(text.slice(0, displayed.length + 1)), speed);
    return () => clearTimeout(t);
  }, [started, displayed, text, speed]);

  return displayed;
}

/* ─────────────────────────── Ember Particles ─────────────────────────── */

function EmberParticles({ count = 40, className = '' }: { count?: number; className?: string }) {
  const embers = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 6,
        duration: 3 + Math.random() * 5,
        size: 2 + Math.random() * 4,
        opacity: 0.3 + Math.random() * 0.7,
        drift: -30 + Math.random() * 60,
      })),
    [count],
  );

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {embers.map((e) => (
        <span
          key={e.id}
          className="absolute rounded-full"
          style={{
            left: `${e.left}%`,
            bottom: '-5%',
            width: e.size,
            height: e.size,
            opacity: 0,
            background: `radial-gradient(circle, #fbbf24 0%, #f97316 60%, transparent 100%)`,
            boxShadow: `0 0 ${e.size * 2}px #f97316, 0 0 ${e.size * 4}px #fbbf2488`,
            animation: `emberRise ${e.duration}s ${e.delay}s infinite ease-out`,
            '--drift': `${e.drift}px`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────── Molten Line ─────────────────────────── */

function MoltenLine() {
  return (
    <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[2px] pointer-events-none z-0">
      <div
        className="w-full h-full"
        style={{
          background: 'linear-gradient(to bottom, transparent 0%, #f97316 15%, #fbbf24 50%, #f97316 85%, transparent 100%)',
          boxShadow: '0 0 12px 4px #f9731688, 0 0 30px 8px #fbbf2444',
          animation: 'moltenPulse 3s ease-in-out infinite',
        }}
      />
    </div>
  );
}

/* ─────────────────────────── SVG Dividers ─────────────────────────── */

function AnvilDivider({ isDark }: { isDark: boolean }) {
  const color = isDark ? '#ca8a04' : '#a16207';
  return (
    <svg viewBox="0 0 400 60" className="w-64 h-12 mx-auto my-8 opacity-60" fill="none">
      <line x1="0" y1="30" x2="140" y2="30" stroke={color} strokeWidth="1" />
      <line x1="260" y1="30" x2="400" y2="30" stroke={color} strokeWidth="1" />
      {/* Anvil body */}
      <rect x="170" y="18" width="60" height="20" rx="2" fill={color} />
      <rect x="160" y="38" width="80" height="6" rx="1" fill={color} />
      <rect x="180" y="10" width="40" height="8" rx="2" fill={color} />
      {/* Horn */}
      <polygon points="170,24 150,28 170,32" fill={color} />
    </svg>
  );
}

function HammerDivider({ isDark }: { isDark: boolean }) {
  const color = isDark ? '#ca8a04' : '#a16207';
  return (
    <svg viewBox="0 0 400 60" className="w-64 h-12 mx-auto my-8 opacity-60" fill="none">
      <line x1="0" y1="30" x2="155" y2="30" stroke={color} strokeWidth="1" />
      <line x1="245" y1="30" x2="400" y2="30" stroke={color} strokeWidth="1" />
      {/* Hammer head */}
      <rect x="175" y="14" width="50" height="20" rx="3" fill={color} />
      {/* Handle */}
      <rect x="196" y="34" width="8" height="18" rx="2" fill={color} />
      {/* Spark lines */}
      <line x1="165" y1="10" x2="170" y2="16" stroke={color} strokeWidth="1.5" />
      <line x1="158" y1="20" x2="166" y2="22" stroke={color} strokeWidth="1.5" />
      <line x1="235" y1="10" x2="230" y2="16" stroke={color} strokeWidth="1.5" />
      <line x1="242" y1="20" x2="234" y2="22" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

/* ─────────────────────────── Forge Process Icons ─────────────────────────── */

function ConceptIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
      <circle cx="24" cy="18" r="10" stroke="currentColor" strokeWidth="2" />
      <path d="M20 28 L20 38 L28 38 L28 28" stroke="currentColor" strokeWidth="2" />
      <line x1="24" y1="12" x2="24" y2="24" stroke="currentColor" strokeWidth="1.5" />
      <line x1="18" y1="18" x2="30" y2="18" stroke="currentColor" strokeWidth="1.5" />
      {/* Glow */}
      <circle cx="24" cy="18" r="4" fill="currentColor" opacity="0.2" />
    </svg>
  );
}

function SculptIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
      {/* Chisel */}
      <line x1="10" y1="38" x2="30" y2="10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="30,10 34,6 38,10 34,14" fill="currentColor" opacity="0.4" stroke="currentColor" strokeWidth="1" />
      {/* Chips */}
      <circle cx="36" cy="20" r="1.5" fill="currentColor" opacity="0.5" />
      <circle cx="40" cy="16" r="1" fill="currentColor" opacity="0.4" />
      <circle cx="38" cy="24" r="1" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

function ForgeIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
      {/* Furnace shape */}
      <rect x="10" y="20" width="28" height="20" rx="3" stroke="currentColor" strokeWidth="2" />
      <rect x="18" y="26" width="12" height="10" rx="1" fill="currentColor" opacity="0.3" />
      {/* Flames */}
      <path d="M20 20 Q22 12 24 16 Q26 12 28 20" stroke="currentColor" strokeWidth="1.5" fill="currentColor" opacity="0.2" />
      <path d="M22 20 Q24 14 26 20" stroke="currentColor" strokeWidth="1" fill="currentColor" opacity="0.15" />
      {/* Chimney */}
      <rect x="22" y="6" width="4" height="8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function TemperIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
      {/* Bucket / quench */}
      <path d="M12 20 L16 40 L32 40 L36 20 Z" stroke="currentColor" strokeWidth="2" fill="currentColor" opacity="0.1" />
      {/* Steam lines */}
      <path d="M20 18 Q22 12 20 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M24 16 Q26 10 24 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M28 18 Q30 12 28 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {/* Water line */}
      <path d="M14 28 Q18 26 22 28 Q26 30 30 28 Q34 26 36 28" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

function DeliveryIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
      {/* Scroll / package */}
      <rect x="12" y="10" width="24" height="28" rx="2" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="36" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
      {/* Seal */}
      <circle cx="24" cy="30" r="5" fill="currentColor" opacity="0.3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M22 30 L24 32 L27 28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─────────────────────────── Keyframe Styles ─────────────────────────── */

const keyframeStyles = `
@keyframes emberRise {
  0% {
    transform: translateY(0) translateX(0) scale(1);
    opacity: 0;
  }
  10% {
    opacity: var(--ember-opacity, 0.8);
  }
  50% {
    opacity: var(--ember-opacity, 0.6);
  }
  100% {
    transform: translateY(-110vh) translateX(var(--drift, 0px)) scale(0.2);
    opacity: 0;
  }
}

@keyframes moltenPulse {
  0%, 100% { opacity: 0.6; filter: blur(1px); }
  50% { opacity: 1; filter: blur(2px); }
}

@keyframes forgeGlow {
  0%, 100% {
    box-shadow: 0 0 15px 2px #f9731644, 0 0 30px 4px #fbbf2422;
  }
  50% {
    box-shadow: 0 0 25px 6px #f9731688, 0 0 50px 10px #fbbf2444;
  }
}

@keyframes moltenBorder {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes iconFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

@keyframes textGlow {
  0%, 100% {
    text-shadow: 0 0 20px #fbbf2488, 0 0 40px #f9731644, 0 0 60px #f9731622;
  }
  50% {
    text-shadow: 0 0 30px #fbbf24aa, 0 0 60px #f9731666, 0 0 90px #f9731644;
  }
}

@keyframes smokeRise {
  0% { transform: translateY(0) scaleX(1); opacity: 0.15; }
  50% { transform: translateY(-20px) scaleX(1.3); opacity: 0.08; }
  100% { transform: translateY(-40px) scaleX(1.6); opacity: 0; }
}

@keyframes cursorBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

@keyframes pullFromForge {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}
`;

/* ─────────────────────────── NAV ─────────────────────────── */

function Navigation({ isDark, toggle }: { isDark: boolean; toggle: () => void }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? isDark
            ? 'bg-obsidian-950/90 backdrop-blur-md shadow-lg shadow-orange-900/20'
            : 'bg-sand-50/90 backdrop-blur-md shadow-lg shadow-gold-600/10'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <a
          href="/5"
          className="font-display text-xl tracking-widest"
          style={{
            background: 'linear-gradient(135deg, #fbbf24, #f97316, #fbbf24)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          BASTET
        </a>

        {/* Design Links */}
        <div className="hidden md:flex items-center gap-6">
          {[1, 2, 3, 4, 5].map((n) => (
            <a
              key={n}
              href={`/${n}`}
              className={`text-sm font-body tracking-wide transition-colors duration-300 ${
                n === 5
                  ? 'text-gold-400 font-semibold'
                  : isDark
                    ? 'text-obsidian-300 hover:text-gold-400'
                    : 'text-sand-600 hover:text-gold-700'
              }`}
            >
              Design {n}
            </a>
          ))}
        </div>

        {/* Toggle */}
        <button
          onClick={toggle}
          className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
            isDark ? 'bg-obsidian-700' : 'bg-sand-300'
          }`}
          aria-label="Toggle dark mode"
        >
          <span
            className={`absolute top-0.5 w-6 h-6 rounded-full transition-all duration-300 flex items-center justify-center text-xs ${
              isDark
                ? 'left-7 bg-gold-500 shadow-md shadow-gold-500/50'
                : 'left-0.5 bg-gold-400 shadow-md shadow-gold-400/50'
            }`}
          >
            {isDark ? '🔥' : '☀️'}
          </span>
        </button>
      </div>
    </nav>
  );
}

/* ─────────────────────────── HERO ─────────────────────────── */

function HeroSection({ isDark }: { isDark: boolean }) {
  const tagline = useTypewriter('Forged in Passion. Sculpted for Legends.', 55, 1200);

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 50% 80%, #451a0322 0%, #0d0d14 70%)'
            : 'radial-gradient(ellipse at 50% 80%, #fef9c333 0%, #fdf8f0 70%)',
        }}
      />

      {/* Warm ambient glow at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1/3 pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 50% 100%, #f9731615 0%, transparent 70%)'
            : 'radial-gradient(ellipse at 50% 100%, #fbbf2415 0%, transparent 70%)',
        }}
      />

      <MoltenLine />
      <EmberParticles count={50} />

      {/* Content */}
      <div className="relative z-10 text-center px-6">
        {/* Forged Title */}
        <h1
          className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl tracking-[0.15em] mb-6 leading-none"
          style={{
            background: 'linear-gradient(180deg, #fef9c3 0%, #fbbf24 30%, #f97316 60%, #ca8a04 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            animation: 'textGlow 4s ease-in-out infinite',
            filter: 'drop-shadow(0 0 30px #f9731644)',
          }}
        >
          BASTET
        </h1>
        <p
          className="font-display text-2xl sm:text-3xl md:text-4xl tracking-[0.3em] mb-12"
          style={{
            background: 'linear-gradient(90deg, #ca8a04, #fbbf24, #ca8a04)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 10px #fbbf2444)',
          }}
        >
          FIGURES
        </p>

        {/* Typewriter tagline */}
        <div className="h-12 flex items-center justify-center">
          <p
            className={`font-accent text-lg sm:text-xl md:text-2xl italic tracking-wide ${
              isDark ? 'text-gold-300' : 'text-gold-700'
            }`}
          >
            {tagline}
            <span
              className="inline-block w-[2px] h-5 ml-1 align-text-bottom"
              style={{
                backgroundColor: isDark ? '#fde047' : '#a16207',
                animation: 'cursorBlink 0.8s step-end infinite',
              }}
            />
          </p>
        </div>

        {/* Scroll indicator */}
        <div className="mt-20 flex flex-col items-center gap-2 opacity-60">
          <span className={`text-xs font-body tracking-widest uppercase ${isDark ? 'text-obsidian-400' : 'text-sand-500'}`}>
            Descend into the Forge
          </span>
          <div
            className={`w-5 h-8 rounded-full border-2 flex justify-center pt-1 ${
              isDark ? 'border-obsidian-500' : 'border-sand-400'
            }`}
          >
            <div
              className={`w-1 h-2 rounded-full ${isDark ? 'bg-gold-500' : 'bg-gold-600'}`}
              style={{ animation: 'emberRise 2s ease-in-out infinite' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── FORGE STORY ─────────────────────────── */

function ForgeStorySection({ isDark, observe, isVisible }: { isDark: boolean; observe: (el: HTMLElement | null) => void; isVisible: (id: string) => boolean }) {
  const paragraphs = [
    {
      id: 'story-1',
      text: "In the heart of the digital forge, where imagination meets precision, Bastet Figures was born. We are artisans of the virtual realm, sculpting every curve, every texture, every detail with the reverence of ancient craftsmen.",
    },
    {
      id: 'story-2',
      text: "Each month, our forge blazes to life with new creations — stylized realism that bridges the gap between fantasy and the tangible. Every sculpt passes through the fire of our exacting standards before it reaches your printer.",
    },
    {
      id: 'story-3',
      text: "This is not mass production. This is sacred craft. Every STL that leaves our forge carries the heat of passion and the weight of dedication. We create for those who understand that printing is an art form.",
    },
  ];

  return (
    <section className={`relative py-32 ${isDark ? 'bg-obsidian-950' : 'bg-sand-50'}`}>
      {/* Smoke effect top */}
      <div
        className="absolute top-0 left-0 right-0 h-40 pointer-events-none"
        style={{
          background: isDark
            ? 'linear-gradient(to bottom, #0d0d14 0%, transparent 100%)'
            : 'linear-gradient(to bottom, #fdf8f0 0%, transparent 100%)',
        }}
      />

      <div className="relative max-w-3xl mx-auto px-6 z-10">
        <h2
          className="font-display text-3xl sm:text-4xl md:text-5xl text-center mb-4 tracking-wider"
          style={{
            background: 'linear-gradient(135deg, #fbbf24, #f97316)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          The Sacred Forge
        </h2>

        <AnvilDivider isDark={isDark} />

        {paragraphs.map((p, i) => (
          <div key={p.id}>
            <div
              ref={observe}
              data-id={p.id}
              className={`transition-all duration-1000 ${
                isVisible(p.id) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              <p
                className={`font-body text-lg leading-relaxed text-center my-10 ${
                  isDark ? 'text-obsidian-200' : 'text-sand-700'
                }`}
              >
                {p.text}
              </p>
            </div>
            {i < paragraphs.length - 1 && <HammerDivider isDark={isDark} />}
          </div>
        ))}

        <AnvilDivider isDark={isDark} />
      </div>
    </section>
  );
}

/* ─────────────────────────── SCULPT SHOWCASE ─────────────────────────── */

const showcaseSculpts = [
  { id: 1, title: 'Sekhmet, War Goddess', style: 'Egyptian Mythology', complexity: 'High Detail' },
  { id: 2, title: 'The Fallen Paladin', style: 'Dark Fantasy', complexity: 'Multi-Part' },
  { id: 3, title: 'Kitsune Spirit', style: 'Japanese Folklore', complexity: 'Presupported' },
  { id: 4, title: 'Dwarven Forgemaster', style: 'Classic Fantasy', complexity: 'Display Base' },
  { id: 5, title: 'Void Dancer', style: 'Sci-Fi Fantasy', complexity: 'Dynamic Pose' },
  { id: 6, title: 'Ancient Dragon Bust', style: 'High Fantasy', complexity: 'Bust Sculpt' },
];

function SculptShowcase({ isDark, observe, isVisible }: { isDark: boolean; observe: (el: HTMLElement | null) => void; isVisible: (id: string) => boolean }) {
  return (
    <section className={`relative py-32 overflow-hidden ${isDark ? 'bg-obsidian-900' : 'bg-sand-100'}`}>
      {/* Background warm glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 50%, #f9731608 0%, transparent 60%)'
            : 'radial-gradient(circle at 50% 50%, #fbbf2408 0%, transparent 60%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 z-10">
        <div className="text-center mb-16">
          <h2
            className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wider mb-4"
            style={{
              background: 'linear-gradient(135deg, #fbbf24, #f97316)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            From the Forge
          </h2>
          <p className={`font-body ${isDark ? 'text-obsidian-300' : 'text-sand-600'}`}>
            Each sculpt, tempered by fire and perfected by passion
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {showcaseSculpts.map((sculpt) => {
            const sid = `sculpt-${sculpt.id}`;
            return (
              <div
                key={sculpt.id}
                ref={observe}
                data-id={sid}
                className={`group relative transition-all duration-700 ${
                  isVisible(sid) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
                }`}
                style={{ transitionDelay: `${sculpt.id * 100}ms` }}
              >
                {/* Card with molten edges */}
                <div
                  className={`relative rounded-lg overflow-hidden cursor-pointer transition-transform duration-500 group-hover:scale-105 ${
                    isDark ? 'bg-obsidian-800' : 'bg-sand-50'
                  }`}
                  style={{
                    animation: 'forgeGlow 3s ease-in-out infinite',
                    animationDelay: `${sculpt.id * 0.5}s`,
                  }}
                >
                  {/* Molten border */}
                  <div
                    className="absolute inset-0 rounded-lg pointer-events-none transition-opacity duration-500 opacity-60 group-hover:opacity-100"
                    style={{
                      background: 'linear-gradient(135deg, #f97316, #fbbf24, #f97316, #fbbf24) padding-box, linear-gradient(135deg, #f97316, #fbbf24, #f97316, #fbbf24) border-box',
                      border: '1px solid transparent',
                      backgroundSize: '300% 300%',
                      animation: 'moltenBorder 4s ease infinite',
                    }}
                  />

                  {/* Sculpt placeholder image area */}
                  <div
                    className={`h-56 flex items-center justify-center relative overflow-hidden ${
                      isDark ? 'bg-obsidian-800' : 'bg-sand-200'
                    }`}
                  >
                    {/* Warm gradient overlay */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                      style={{
                        background: 'radial-gradient(circle at 50% 80%, #f9731622 0%, transparent 70%)',
                      }}
                    />
                    <div className="text-center z-10">
                      <div
                        className="w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center"
                        style={{
                          background: isDark
                            ? 'linear-gradient(135deg, #854d0e, #a16207)'
                            : 'linear-gradient(135deg, #fef08a, #fde047)',
                          boxShadow: '0 0 20px #f9731633',
                        }}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke={isDark ? '#fbbf24' : '#854d0e'} strokeWidth="1.5" className="w-8 h-8">
                          <path d="M12 2L14.5 9.5H22L16 14.5L18.5 22L12 17.5L5.5 22L8 14.5L2 9.5H9.5L12 2Z" />
                        </svg>
                      </div>
                      <span className={`text-xs font-body uppercase tracking-wider ${isDark ? 'text-obsidian-400' : 'text-sand-500'}`}>
                        STL Preview
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-5">
                    <h3 className={`font-display text-lg tracking-wide mb-2 ${isDark ? 'text-gold-300' : 'text-gold-800'}`}>
                      {sculpt.title}
                    </h3>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-body px-2 py-0.5 rounded-full ${
                          isDark ? 'bg-obsidian-700 text-obsidian-300' : 'bg-sand-200 text-sand-600'
                        }`}
                      >
                        {sculpt.style}
                      </span>
                      <span
                        className={`text-xs font-body px-2 py-0.5 rounded-full ${
                          isDark ? 'bg-obsidian-700 text-gold-400' : 'bg-gold-100 text-gold-700'
                        }`}
                      >
                        {sculpt.complexity}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── PRICING TIERS ─────────────────────────── */

const tiers = [
  {
    id: 'apprentice',
    name: 'Apprentice',
    price: 10,
    stls: '3 STLs',
    features: ['3 curated STL sculpts per month', 'Access to community Discord', 'Monthly newsletter', 'Painting guides'],
    accent: false,
  },
  {
    id: 'artisan',
    name: 'Artisan',
    price: 20,
    stls: '8 STLs + Pre-Supported',
    features: [
      '8 STL sculpts per month',
      'Pre-supported versions included',
      'Multiple size variants',
      'Work-in-progress previews',
      'Vote on future sculpts',
    ],
    accent: false,
  },
  {
    id: 'mastersmith',
    name: 'Master Smith',
    price: 35,
    stls: 'All STLs + Pre-Supported + Exclusive',
    features: [
      'Every sculpt we produce',
      'Pre-supported versions included',
      'Exclusive Master Smith sculpts',
      'Early access to releases',
      'Commercial license for small runs',
      'Direct sculptor Q&A sessions',
    ],
    accent: true,
  },
];

function PricingSection({ isDark, observe, isVisible }: { isDark: boolean; observe: (el: HTMLElement | null) => void; isVisible: (id: string) => boolean }) {
  return (
    <section className={`relative py-32 ${isDark ? 'bg-obsidian-950' : 'bg-sand-50'}`}>
      <div className="relative max-w-6xl mx-auto px-6 z-10">
        <div className="text-center mb-16">
          <h2
            className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wider mb-4"
            style={{
              background: 'linear-gradient(135deg, #fbbf24, #f97316)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Choose Your Forge
          </h2>
          <p className={`font-body ${isDark ? 'text-obsidian-300' : 'text-sand-600'}`}>
            Every tier opens the doors to sacred craftsmanship
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {tiers.map((tier, idx) => {
            const tid = `tier-${tier.id}`;
            return (
              <div
                key={tier.id}
                ref={observe}
                data-id={tid}
                className={`transition-all duration-700 ${
                  isVisible(tid) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
                }`}
                style={{ transitionDelay: `${idx * 150}ms` }}
              >
                <div
                  className={`relative h-full rounded-xl p-[2px] ${tier.accent ? '' : ''}`}
                  style={
                    tier.accent
                      ? {
                          background: 'linear-gradient(135deg, #f97316, #fbbf24, #ef4444, #fbbf24, #f97316)',
                          backgroundSize: '400% 400%',
                          animation: 'moltenBorder 3s ease infinite',
                          boxShadow: '0 0 30px 5px #f9731644, 0 0 60px 10px #fbbf2422',
                        }
                      : {
                          background: isDark
                            ? 'linear-gradient(135deg, #3a3a4a, #47475a)'
                            : 'linear-gradient(135deg, #e8d5b0, #d4b882)',
                        }
                  }
                >
                  <div
                    className={`h-full rounded-xl p-8 flex flex-col ${
                      isDark ? 'bg-obsidian-900' : 'bg-sand-50'
                    }`}
                  >
                    {/* Tier name */}
                    <div className="text-center mb-6">
                      {tier.accent && (
                        <span className="inline-block text-xs font-body uppercase tracking-widest text-orange-400 mb-2">
                          Most Popular
                        </span>
                      )}
                      <h3
                        className={`font-display text-2xl tracking-wider ${
                          tier.accent
                            ? ''
                            : isDark
                              ? 'text-gold-400'
                              : 'text-gold-700'
                        }`}
                        style={
                          tier.accent
                            ? {
                                background: 'linear-gradient(135deg, #fbbf24, #f97316)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                              }
                            : undefined
                        }
                      >
                        {tier.name}
                      </h3>
                    </div>

                    {/* Price */}
                    <div className="text-center mb-2">
                      <span className={`text-5xl font-display ${isDark ? 'text-obsidian-100' : 'text-sand-800'}`}>
                        ${tier.price}
                      </span>
                      <span className={`text-sm font-body ${isDark ? 'text-obsidian-400' : 'text-sand-500'}`}>/month</span>
                    </div>

                    {/* STL count badge */}
                    <div className="text-center mb-8">
                      <span
                        className={`inline-block text-xs font-body px-3 py-1 rounded-full ${
                          isDark ? 'bg-obsidian-800 text-gold-400' : 'bg-gold-100 text-gold-700'
                        }`}
                      >
                        {tier.stls}
                      </span>
                    </div>

                    {/* Features */}
                    <ul className="flex-1 space-y-3 mb-8">
                      {tier.features.map((f) => (
                        <li key={f} className="flex items-start gap-3">
                          <span className="mt-1 flex-shrink-0">
                            <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none">
                              <circle cx="8" cy="8" r="7" stroke={tier.accent ? '#f97316' : isDark ? '#ca8a04' : '#a16207'} strokeWidth="1.5" />
                              <path d="M5 8L7 10L11 6" stroke={tier.accent ? '#f97316' : isDark ? '#ca8a04' : '#a16207'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                          <span className={`text-sm font-body ${isDark ? 'text-obsidian-200' : 'text-sand-700'}`}>{f}</span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA Button */}
                    <button
                      className={`w-full py-3 rounded-lg font-display text-sm tracking-widest uppercase transition-all duration-300 ${
                        tier.accent
                          ? 'text-obsidian-950 hover:shadow-lg hover:shadow-orange-500/30'
                          : isDark
                            ? 'border border-gold-700 text-gold-400 hover:bg-gold-700/20'
                            : 'border border-gold-600 text-gold-700 hover:bg-gold-100'
                      }`}
                      style={
                        tier.accent
                          ? {
                              background: 'linear-gradient(135deg, #fbbf24, #f97316)',
                              boxShadow: '0 0 15px #f9731644',
                            }
                          : undefined
                      }
                    >
                      Enter the Forge
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── CREATION PROCESS ─────────────────────────── */

const processSteps = [
  { id: 'step-concept', label: 'Concept', desc: 'Inspiration strikes. We sketch, research, and design every sculpt with lore-rich backstories and dynamic poses.', Icon: ConceptIcon },
  { id: 'step-sculpt', label: 'Sculpting', desc: 'Digital clay takes form. Our sculptors refine every muscle, fold, and texture until perfection is achieved.', Icon: SculptIcon },
  { id: 'step-forge', label: 'Forging', desc: 'Printing preparation begins. Models are hollowed, keyed, and optimized for flawless resin output.', Icon: ForgeIcon },
  { id: 'step-temper', label: 'Tempering', desc: 'Quality assurance through rigorous test prints. Every sculpt must survive the forge before release.', Icon: TemperIcon },
  { id: 'step-delivery', label: 'Delivery', desc: 'The finished STL files are delivered to our patrons, ready to be brought to life on their own forges.', Icon: DeliveryIcon },
];

function CreationProcess({ isDark, observe, isVisible }: { isDark: boolean; observe: (el: HTMLElement | null) => void; isVisible: (id: string) => boolean }) {
  return (
    <section className={`relative py-32 ${isDark ? 'bg-obsidian-900' : 'bg-sand-100'}`}>
      <div className="relative max-w-3xl mx-auto px-6 z-10">
        <div className="text-center mb-20">
          <h2
            className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wider mb-4"
            style={{
              background: 'linear-gradient(135deg, #fbbf24, #f97316)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            The Creation Process
          </h2>
          <p className={`font-body ${isDark ? 'text-obsidian-300' : 'text-sand-600'}`}>
            From spark of inspiration to sacred artifact
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Molten connecting line */}
          <div
            className="absolute left-6 md:left-1/2 md:-translate-x-1/2 top-0 bottom-0 w-[3px]"
            style={{
              background: 'linear-gradient(to bottom, #f97316, #fbbf24, #f97316, #fbbf24, #f97316)',
              boxShadow: '0 0 10px 2px #f9731644, 0 0 20px 4px #fbbf2422',
              animation: 'moltenPulse 4s ease-in-out infinite',
            }}
          />

          {processSteps.map((step, i) => {
            const isLeft = i % 2 === 0;
            return (
              <div
                key={step.id}
                ref={observe}
                data-id={step.id}
                className={`relative flex items-center mb-16 last:mb-0 transition-all duration-700 ${
                  isVisible(step.id) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: `${i * 150}ms` }}
              >
                {/* Mobile layout (icon left, content right) */}
                <div className="md:hidden flex items-start gap-6 w-full">
                  {/* Node */}
                  <div
                    className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center z-10"
                    style={{
                      background: isDark
                        ? 'linear-gradient(135deg, #854d0e, #a16207)'
                        : 'linear-gradient(135deg, #fde047, #fbbf24)',
                      boxShadow: '0 0 15px #f9731644',
                      animation: 'iconFloat 3s ease-in-out infinite',
                      animationDelay: `${i * 0.4}s`,
                      color: isDark ? '#fbbf24' : '#713f12',
                    }}
                  >
                    <step.Icon />
                  </div>

                  <div>
                    <h3
                      className={`font-display text-lg tracking-wider mb-2 ${
                        isDark ? 'text-gold-300' : 'text-gold-700'
                      }`}
                    >
                      {step.label}
                    </h3>
                    <p className={`font-body text-sm leading-relaxed ${isDark ? 'text-obsidian-300' : 'text-sand-600'}`}>
                      {step.desc}
                    </p>
                  </div>
                </div>

                {/* Desktop layout (alternating left/right) */}
                <div className="hidden md:grid md:grid-cols-[1fr_auto_1fr] md:gap-8 w-full items-center">
                  {/* Left content */}
                  <div className={`${isLeft ? 'text-right' : ''}`}>
                    {isLeft && (
                      <>
                        <h3 className={`font-display text-xl tracking-wider mb-2 ${isDark ? 'text-gold-300' : 'text-gold-700'}`}>
                          {step.label}
                        </h3>
                        <p className={`font-body text-sm leading-relaxed ${isDark ? 'text-obsidian-300' : 'text-sand-600'}`}>
                          {step.desc}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Center node */}
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center z-10"
                    style={{
                      background: isDark
                        ? 'linear-gradient(135deg, #854d0e, #a16207)'
                        : 'linear-gradient(135deg, #fde047, #fbbf24)',
                      boxShadow: '0 0 15px #f9731644',
                      animation: 'iconFloat 3s ease-in-out infinite',
                      animationDelay: `${i * 0.4}s`,
                      color: isDark ? '#fbbf24' : '#713f12',
                    }}
                  >
                    <step.Icon />
                  </div>

                  {/* Right content */}
                  <div>
                    {!isLeft && (
                      <>
                        <h3 className={`font-display text-xl tracking-wider mb-2 ${isDark ? 'text-gold-300' : 'text-gold-700'}`}>
                          {step.label}
                        </h3>
                        <p className={`font-body text-sm leading-relaxed ${isDark ? 'text-obsidian-300' : 'text-sand-600'}`}>
                          {step.desc}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── COMMUNITY FORGE ─────────────────────────── */

const communityStats = [
  { label: 'Active Forgers', value: '2,800+' },
  { label: 'Sculpts Released', value: '350+' },
  { label: 'Prints Shared', value: '12,000+' },
  { label: 'Countries', value: '45+' },
];

const communityPrints = [
  { id: 1, title: 'Sekhmet Print', user: 'ForgeHammer42', height: 'h-48' },
  { id: 2, title: 'Paladin Diorama', user: 'ResinKnight', height: 'h-64' },
  { id: 3, title: 'Kitsune Painted', user: 'BrushMaster', height: 'h-56' },
  { id: 4, title: 'Dragon Bust Gold', user: 'AnvilCrafter', height: 'h-52' },
  { id: 5, title: 'Void Dancer NMM', user: 'MetalMage', height: 'h-60' },
  { id: 6, title: 'Forgemaster Scene', user: 'PrintSmith', height: 'h-44' },
  { id: 7, title: 'Egyptian Diorama', user: 'SandStorm3D', height: 'h-56' },
  { id: 8, title: 'Spirit Collection', user: 'GhostPrinter', height: 'h-48' },
];

function CommunityForge({ isDark, observe, isVisible }: { isDark: boolean; observe: (el: HTMLElement | null) => void; isVisible: (id: string) => boolean }) {
  return (
    <section className={`relative py-32 ${isDark ? 'bg-obsidian-950' : 'bg-sand-50'}`}>
      <div className="relative max-w-7xl mx-auto px-6 z-10">
        <div className="text-center mb-16">
          <h2
            className="font-display text-3xl sm:text-4xl md:text-5xl tracking-wider mb-4"
            style={{
              background: 'linear-gradient(135deg, #fbbf24, #f97316)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            The Community Forge
          </h2>
          <p className={`font-body max-w-xl mx-auto ${isDark ? 'text-obsidian-300' : 'text-sand-600'}`}>
            Every print shared is a testament to the forge. See what our artisans have created.
          </p>
        </div>

        {/* Stats */}
        <div
          ref={observe}
          data-id="community-stats"
          className={`grid grid-cols-2 md:grid-cols-4 gap-6 mb-20 transition-all duration-700 ${
            isVisible('community-stats') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {communityStats.map((s) => (
            <div
              key={s.label}
              className={`text-center p-6 rounded-xl ${isDark ? 'bg-obsidian-800/60' : 'bg-sand-100'}`}
              style={{
                boxShadow: isDark ? '0 0 20px #f9731611' : '0 0 20px #fbbf2411',
              }}
            >
              <div
                className="font-display text-3xl md:text-4xl mb-1"
                style={{
                  background: 'linear-gradient(135deg, #fbbf24, #f97316)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {s.value}
              </div>
              <div className={`font-body text-sm ${isDark ? 'text-obsidian-400' : 'text-sand-500'}`}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Masonry grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
          {communityPrints.map((print) => {
            const pid = `print-${print.id}`;
            return (
              <div
                key={print.id}
                ref={observe}
                data-id={pid}
                className={`break-inside-avoid transition-all duration-700 ${
                  isVisible(pid) ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}
                style={{ transitionDelay: `${print.id * 80}ms` }}
              >
                <div
                  className={`rounded-lg overflow-hidden group cursor-pointer ${
                    isDark ? 'bg-obsidian-800' : 'bg-sand-200'
                  }`}
                >
                  {/* Placeholder image */}
                  <div
                    className={`${print.height} flex items-center justify-center relative overflow-hidden`}
                    style={{
                      background: isDark
                        ? `linear-gradient(135deg, #1a1a24 0%, #2d2d3a 100%)`
                        : `linear-gradient(135deg, #f5ead6 0%, #e8d5b0 100%)`,
                    }}
                  >
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: 'radial-gradient(circle, #f9731611 0%, transparent 70%)' }} />
                    <svg viewBox="0 0 48 48" className={`w-12 h-12 opacity-30 ${isDark ? 'text-obsidian-500' : 'text-sand-400'}`} fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="6" y="6" width="36" height="36" rx="4" />
                      <circle cx="18" cy="18" r="4" />
                      <path d="M6 34 L16 24 L24 32 L32 22 L42 32 L42 38 C42 40.2 40.2 42 38 42 L10 42 C7.8 42 6 40.2 6 38 Z" fill="currentColor" opacity="0.2" />
                    </svg>
                  </div>
                  <div className="p-3">
                    <p className={`font-body text-sm font-medium ${isDark ? 'text-obsidian-200' : 'text-sand-700'}`}>
                      {print.title}
                    </p>
                    <p className={`font-body text-xs ${isDark ? 'text-obsidian-500' : 'text-sand-400'}`}>
                      by {print.user}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── CTA SECTION ─────────────────────────── */

function CTASection({ isDark }: { isDark: boolean }) {
  return (
    <section className="relative py-32 overflow-hidden">
      {/* Dramatic background */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 50% 100%, #451a0333 0%, #0d0d14 60%)'
            : 'radial-gradient(ellipse at 50% 100%, #fef9c344 0%, #fdf8f0 60%)',
        }}
      />

      {/* Top heat haze */}
      <div
        className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: isDark
            ? 'linear-gradient(to bottom, #1a1a24 0%, transparent 100%)'
            : 'linear-gradient(to bottom, #f5ead6 0%, transparent 100%)',
        }}
      />

      <EmberParticles count={30} />

      <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
        <h2
          className="font-display text-4xl sm:text-5xl md:text-6xl tracking-wider mb-6"
          style={{
            background: 'linear-gradient(180deg, #fef9c3, #fbbf24, #f97316)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            animation: 'textGlow 4s ease-in-out infinite',
          }}
        >
          Join the Forge
        </h2>

        <p className={`font-body text-lg mb-4 max-w-xl mx-auto ${isDark ? 'text-obsidian-200' : 'text-sand-700'}`}>
          The fire awaits. Step into the Sacred Forge and claim your place among the artisans.
        </p>
        <p className={`font-body text-sm mb-12 ${isDark ? 'text-obsidian-400' : 'text-sand-500'}`}>
          New sculpts are forged on the 1st of every month. Don't let the embers die.
        </p>

        {/* Glowing CTA Button */}
        <button
          className="group relative px-12 py-4 rounded-lg font-display text-lg tracking-[0.2em] uppercase text-obsidian-950 transition-all duration-500 hover:scale-105"
          style={{
            background: 'linear-gradient(135deg, #fbbf24, #f97316)',
            boxShadow: '0 0 20px 4px #f9731644, 0 0 40px 8px #fbbf2422',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.boxShadow =
              '0 0 35px 8px #f9731688, 0 0 70px 15px #fbbf2444, 0 0 100px 20px #f9731622';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.boxShadow =
              '0 0 20px 4px #f9731644, 0 0 40px 8px #fbbf2422';
          }}
        >
          Subscribe Now
        </button>

        <p className={`mt-6 text-xs font-body ${isDark ? 'text-obsidian-500' : 'text-sand-400'}`}>
          Cancel anytime. Your forge access remains until the end of the billing period.
        </p>
      </div>
    </section>
  );
}

/* ─────────────────────────── FOOTER ─────────────────────────── */

function Footer({ isDark }: { isDark: boolean }) {
  return (
    <footer className={`relative py-16 overflow-hidden ${isDark ? 'bg-obsidian-950' : 'bg-sand-900'}`}>
      {/* Smoke gradient rising up */}
      <div
        className="absolute bottom-0 left-0 right-0 h-full pointer-events-none"
        style={{
          background: isDark
            ? 'linear-gradient(to top, #0d0d1400 0%, #0d0d14 100%)'
            : 'linear-gradient(to top, #2e221000 0%, #2e2210 100%)',
        }}
      />

      {/* Subtle ember particles */}
      <EmberParticles count={12} />

      {/* Smoke wisps */}
      <div className="absolute bottom-10 left-1/4 pointer-events-none">
        <div
          className="w-40 h-20 rounded-full opacity-10"
          style={{
            background: 'radial-gradient(ellipse, #f9731644, transparent)',
            filter: 'blur(20px)',
            animation: 'smokeRise 6s ease-in-out infinite',
          }}
        />
      </div>
      <div className="absolute bottom-10 right-1/3 pointer-events-none">
        <div
          className="w-32 h-16 rounded-full opacity-10"
          style={{
            background: 'radial-gradient(ellipse, #fbbf2444, transparent)',
            filter: 'blur(20px)',
            animation: 'smokeRise 8s ease-in-out infinite 2s',
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div>
            <h3
              className="font-display text-2xl tracking-[0.2em] mb-4"
              style={{
                background: 'linear-gradient(135deg, #fbbf24, #f97316)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              BASTET FIGURES
            </h3>
            <p className="font-body text-sm text-obsidian-400 leading-relaxed">
              Premium 3D sculpts for resin printing, forged with passion and delivered monthly to our community of artisans.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-display text-sm tracking-widest text-gold-500 mb-4">THE FORGE</h4>
            <ul className="space-y-2">
              {['Gallery', 'Pricing', 'Community', 'FAQ', 'Contact'].map((link) => (
                <li key={link}>
                  <a href="#" className="font-body text-sm text-obsidian-400 hover:text-gold-400 transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-display text-sm tracking-widest text-gold-500 mb-4">FOLLOW THE EMBERS</h4>
            <ul className="space-y-2">
              {['Patreon', 'Instagram', 'Discord', 'Twitter/X', 'MyMiniFactory'].map((link) => (
                <li key={link}>
                  <a href="#" className="font-body text-sm text-obsidian-400 hover:text-gold-400 transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-obsidian-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-body text-xs text-obsidian-500">
            &copy; 2026 Bastet Figures. All rights reserved. Forged with fire and devotion.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="font-body text-xs text-obsidian-500 hover:text-gold-500 transition-colors">
              Terms
            </a>
            <a href="#" className="font-body text-xs text-obsidian-500 hover:text-gold-500 transition-colors">
              Privacy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────────────── MAIN COMPONENT ─────────────────────────── */

export default function Design5() {
  const { isDark, toggle } = useDarkMode();
  const { observe, isVisible } = useIntersection(0.12);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: keyframeStyles }} />

      <div
        className={`min-h-screen transition-colors duration-500 ${
          isDark ? 'bg-obsidian-950 text-obsidian-100' : 'bg-sand-50 text-sand-800'
        }`}
      >
        <Navigation isDark={isDark} toggle={toggle} />
        <HeroSection isDark={isDark} />
        <ForgeStorySection isDark={isDark} observe={observe} isVisible={isVisible} />
        <SculptShowcase isDark={isDark} observe={observe} isVisible={isVisible} />
        <PricingSection isDark={isDark} observe={observe} isVisible={isVisible} />
        <CreationProcess isDark={isDark} observe={observe} isVisible={isVisible} />
        <CommunityForge isDark={isDark} observe={observe} isVisible={isVisible} />
        <CTASection isDark={isDark} />
        <Footer isDark={isDark} />
      </div>
    </>
  );
}
