import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useDarkMode } from '../hooks/useDarkMode';

/* =============================================================
   DESIGN 4 — "The Divine Pantheon"
   VOGUE meets Ancient Egypt. High-fashion editorial luxury.
   ============================================================= */

// ─── Intersection-observer hook ─────────────────────────────
function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.unobserve(el); } },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

// ─── Animated counter hook ──────────────────────────────────
function useCounter(target: number, visible: boolean, duration = 2000) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const step = target / (duration / 16);
    const id = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(id); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(id);
  }, [visible, target, duration]);
  return count;
}

// ─── Gold-leaf particle ─────────────────────────────────────
interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  rotation: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
}

function GoldParticles() {
  const particles = useMemo<Particle[]>(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -(Math.random() * 30),
      size: 3 + Math.random() * 8,
      rotation: Math.random() * 360,
      duration: 6 + Math.random() * 8,
      delay: Math.random() * 10,
      opacity: 0.25 + Math.random() * 0.55,
      drift: -30 + Math.random() * 60,
    })),
  []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
            borderRadius: p.size > 6 ? '1px' : '50%',
            background: `linear-gradient(135deg, #facc15, #eab308, #ca8a04)`,
            animation: `goldFall ${p.duration}s ${p.delay}s linear infinite`,
            ['--drift' as string]: `${p.drift}px`,
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
      <style>{`
        @keyframes goldFall {
          0%   { transform: translateY(0) translateX(0) rotate(0deg);   opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { transform: translateY(110vh) translateX(var(--drift)) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// ─── Egyptian geometric pattern (CSS art) ───────────────────
function EgyptianPattern({ isDark }: { isDark: boolean }) {
  const gold = isDark ? '#eab308' : '#ca8a04';
  const goldLight = isDark ? 'rgba(234,179,8,0.15)' : 'rgba(202,138,4,0.10)';
  const goldMed = isDark ? 'rgba(234,179,8,0.30)' : 'rgba(202,138,4,0.22)';

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Radiating circles */}
      {[...Array(5)].map((_, i) => (
        <div
          key={`circle-${i}`}
          className="absolute rounded-full border"
          style={{
            width: `${(i + 1) * 18}%`,
            height: `${(i + 1) * 18}%`,
            borderColor: i % 2 === 0 ? goldMed : goldLight,
            animation: `spinSlow ${20 + i * 8}s linear infinite ${i % 2 === 0 ? '' : 'reverse'}`,
          }}
        />
      ))}

      {/* Central Eye of Horus inspired shape */}
      <div className="relative" style={{ width: 220, height: 220 }}>
        {/* Outer diamond */}
        <div
          className="absolute inset-0"
          style={{
            border: `2px solid ${gold}`,
            transform: 'rotate(45deg)',
            opacity: 0.7,
          }}
        />
        {/* Inner diamond */}
        <div
          className="absolute"
          style={{
            top: '20%', left: '20%', width: '60%', height: '60%',
            border: `1px solid ${gold}`,
            transform: 'rotate(45deg)',
            opacity: 0.5,
          }}
        />
        {/* Center circle */}
        <div
          className="absolute rounded-full"
          style={{
            top: '35%', left: '35%', width: '30%', height: '30%',
            border: `2px solid ${gold}`,
            background: `radial-gradient(circle, ${goldLight} 0%, transparent 70%)`,
          }}
        />
        {/* Dot */}
        <div
          className="absolute rounded-full"
          style={{
            top: '46%', left: '46%', width: '8%', height: '8%',
            background: gold,
          }}
        />
      </div>

      {/* Triangles */}
      {[0, 90, 180, 270].map((deg) => (
        <div
          key={`tri-${deg}`}
          className="absolute"
          style={{
            width: 0, height: 0,
            borderLeft: '30px solid transparent',
            borderRight: '30px solid transparent',
            borderBottom: `52px solid ${goldMed}`,
            transform: `rotate(${deg}deg) translateY(-160px)`,
          }}
        />
      ))}

      {/* Diagonal lines */}
      {[45, 135, 225, 315].map((deg) => (
        <div
          key={`line-${deg}`}
          className="absolute"
          style={{
            width: 2,
            height: '70%',
            background: `linear-gradient(to bottom, transparent, ${goldMed}, transparent)`,
            transform: `rotate(${deg}deg)`,
          }}
        />
      ))}

      {/* Golden ratio spiral approximation */}
      <div
        className="absolute rounded-full"
        style={{
          width: '80%',
          height: '80%',
          border: `1px solid ${goldLight}`,
          borderTopColor: 'transparent',
          borderLeftColor: 'transparent',
          animation: 'spinSlow 30s linear infinite',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: '55%',
          height: '55%',
          border: `1px solid ${goldLight}`,
          borderBottomColor: 'transparent',
          borderRightColor: 'transparent',
          animation: 'spinSlow 22s linear infinite reverse',
        }}
      />

      {/* Ankh cross lines */}
      <div className="absolute" style={{ width: 2, height: '100%', background: `linear-gradient(to bottom, transparent, ${goldLight}, transparent)` }} />
      <div className="absolute" style={{ width: '100%', height: 2, background: `linear-gradient(to right, transparent, ${goldLight}, transparent)` }} />

      <style>{`
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// ─── Navigation ─────────────────────────────────────────────
function Nav({ isDark, toggle }: { isDark: boolean; toggle: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const bg = isDark
    ? scrolled ? 'rgba(13,13,20,0.85)' : 'transparent'
    : scrolled ? 'rgba(253,248,240,0.85)' : 'transparent';

  const links = [
    { href: '/1', label: 'I' },
    { href: '/2', label: 'II' },
    { href: '/3', label: 'III' },
    { href: '/4', label: 'IV' },
    { href: '/5', label: 'V' },
  ];

  return (
    <nav
      className="fixed top-0 left-0 w-full z-50 transition-all duration-500"
      style={{
        background: bg,
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled
          ? `1px solid ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(202,138,4,0.15)'}`
          : '1px solid transparent',
      }}
    >
      <div className="max-w-[1440px] mx-auto flex items-center justify-between px-6 md:px-12 py-4">
        {/* Logo */}
        <a href="/4" className={`font-display text-lg tracking-[0.3em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-700'}`}>
          Bastet
        </a>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`font-display text-xs tracking-[0.25em] uppercase transition-colors duration-300 ${
                isDark
                  ? 'text-obsidian-300 hover:text-gold-400'
                  : 'text-obsidian-500 hover:text-gold-700'
              }`}
            >
              {l.label}
            </a>
          ))}

          {/* Dark mode toggle */}
          <button
            onClick={toggle}
            aria-label="Toggle dark mode"
            className={`ml-4 w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 cursor-pointer ${
              isDark
                ? 'border-gold-600 text-gold-400 hover:bg-gold-400/10'
                : 'border-gold-700 text-gold-700 hover:bg-gold-700/10'
            }`}
          >
            {isDark ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className={`md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 cursor-pointer ${isDark ? 'text-gold-400' : 'text-gold-700'}`}
          aria-label="Menu"
        >
          <span className={`block w-6 h-px transition-all duration-300 ${isDark ? 'bg-gold-400' : 'bg-gold-700'} ${menuOpen ? 'rotate-45 translate-y-[4px]' : ''}`} />
          <span className={`block w-6 h-px transition-all duration-300 ${isDark ? 'bg-gold-400' : 'bg-gold-700'} ${menuOpen ? '-rotate-45 -translate-y-[3px]' : ''}`} />
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-500 ${menuOpen ? 'max-h-80' : 'max-h-0'}`}
        style={{
          background: isDark ? 'rgba(13,13,20,0.95)' : 'rgba(253,248,240,0.95)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <div className="flex flex-col items-center gap-5 py-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`font-display text-sm tracking-[0.3em] uppercase ${isDark ? 'text-obsidian-300 hover:text-gold-400' : 'text-obsidian-500 hover:text-gold-700'}`}
            >
              {l.label}
            </a>
          ))}
          <button
            onClick={toggle}
            className={`mt-2 font-body text-xs tracking-[0.2em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-700'} cursor-pointer`}
          >
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </div>
    </nav>
  );
}

// ─── 1. Hero ────────────────────────────────────────────────
function Hero({ isDark }: { isDark: boolean }) {
  return (
    <section className="relative min-h-screen flex overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{ background: isDark ? '#0d0d14' : '#fdf8f0' }}
      />

      <GoldParticles />

      {/* Content */}
      <div className="relative z-10 flex flex-col lg:flex-row w-full min-h-screen">
        {/* Left: Typography */}
        <div className="flex-1 flex items-center justify-center px-8 md:px-16 py-32 lg:py-0">
          <div className="space-y-0">
            {['B','A','S','T','E','T'].map((letter, i) => (
              <div
                key={i}
                className={`font-display leading-none tracking-[0.15em] transition-colors duration-700 ${
                  isDark ? 'text-sand-100' : 'text-obsidian-900'
                }`}
                style={{
                  fontSize: 'clamp(3.5rem, 10vw, 9rem)',
                  animation: `heroLetterIn 0.8s ${i * 0.1}s ease-out both`,
                }}
              >
                {letter}
              </div>
            ))}
            <div
              className={`font-display tracking-[0.4em] uppercase mt-6 transition-colors duration-700 ${
                isDark ? 'text-gold-400' : 'text-gold-700'
              }`}
              style={{
                fontSize: 'clamp(0.65rem, 1.2vw, 1rem)',
                animation: 'heroLetterIn 1s 0.8s ease-out both',
              }}
            >
              Figures
            </div>
          </div>
        </div>

        {/* Right: Geometric pattern */}
        <div className="flex-1 relative hidden lg:flex items-center justify-center">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background: isDark
                ? 'radial-gradient(ellipse at 50% 50%, rgba(234,179,8,0.08) 0%, transparent 70%)'
                : 'radial-gradient(ellipse at 50% 50%, rgba(202,138,4,0.06) 0%, transparent 70%)',
            }}
          />
          <div className="w-[80%] h-[80%]">
            <EgyptianPattern isDark={isDark} />
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
        style={{ animation: 'float 3s ease-in-out infinite' }}
      >
        <span
          className={`font-body text-[10px] tracking-[0.35em] uppercase ${isDark ? 'text-obsidian-400' : 'text-obsidian-400'}`}
        >
          Scroll
        </span>
        <div className={`w-px h-8 ${isDark ? 'bg-gold-600' : 'bg-gold-700'}`} style={{ animation: 'scrollLine 2s ease-in-out infinite' }} />
      </div>

      <style>{`
        @keyframes heroLetterIn {
          from { opacity: 0; transform: translateY(40px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50%      { transform: translateX(-50%) translateY(-8px); }
        }
        @keyframes scrollLine {
          0%   { transform: scaleY(0); transform-origin: top; }
          50%  { transform: scaleY(1); transform-origin: top; }
          51%  { transform: scaleY(1); transform-origin: bottom; }
          100% { transform: scaleY(0); transform-origin: bottom; }
        }
      `}</style>
    </section>
  );
}

// ─── 2. Brand Statement ─────────────────────────────────────
function BrandStatement({ isDark }: { isDark: boolean }) {
  const { ref, visible } = useReveal(0.2);

  return (
    <section
      ref={ref}
      className="relative py-32 md:py-48 px-8 md:px-16 overflow-hidden"
      style={{ background: isDark ? '#0d0d14' : '#fdf8f0' }}
    >
      {/* Decorative line */}
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-px h-24 transition-all duration-1000 ${visible ? 'opacity-100' : 'opacity-0'}`}
        style={{ background: isDark ? 'linear-gradient(to bottom, transparent, #eab308)' : 'linear-gradient(to bottom, transparent, #ca8a04)' }}
      />

      <div className="max-w-[1200px] mx-auto text-center">
        <blockquote
          className={`font-accent italic leading-tight transition-all duration-1000 ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
          } ${isDark ? 'text-sand-100' : 'text-obsidian-900'}`}
          style={{ fontSize: 'clamp(1.8rem, 5vw, 4.5rem)' }}
        >
          &ldquo;Where mythology meets<br className="hidden md:block" /> the art of{' '}
          <span className={isDark ? 'text-gold-400' : 'text-gold-600'}>3D sculpting</span>&rdquo;
        </blockquote>

        <div
          className={`mt-12 w-24 h-px mx-auto transition-all duration-1000 delay-300 ${
            visible ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
          }`}
          style={{ background: isDark ? '#eab308' : '#ca8a04' }}
        />

        <p
          className={`mt-8 font-body text-sm md:text-base tracking-wide max-w-xl mx-auto leading-relaxed transition-all duration-1000 delay-500 ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          } ${isDark ? 'text-obsidian-300' : 'text-obsidian-500'}`}
        >
          Every month, we breathe life into legends. Our premium STL sculpts blend
          stylized realism with mythological grandeur, each piece a tribute to the
          divine pantheon.
        </p>
      </div>
    </section>
  );
}

// ─── 3. Featured Collection Grid ────────────────────────────
const collections = [
  { title: 'Anubis Rising', category: 'Egyptian', span: 'lg:col-span-2 lg:row-span-2', aspect: 'aspect-square' },
  { title: 'Athena\'s Aegis', category: 'Greek', span: '', aspect: 'aspect-[3/4]' },
  { title: 'Fenrir Unbound', category: 'Norse', span: '', aspect: 'aspect-[3/4]' },
  { title: 'Medusa\'s Gaze', category: 'Greek', span: 'lg:col-span-2', aspect: 'aspect-[16/9]' },
  { title: 'Sekhmet', category: 'Egyptian', span: '', aspect: 'aspect-[3/4]' },
  { title: 'Valkyrie', category: 'Norse', span: '', aspect: 'aspect-square' },
  { title: 'Thoth\'s Wisdom', category: 'Egyptian', span: '', aspect: 'aspect-[3/4]' },
];

function CollectionCard({ item, isDark, delay }: { item: typeof collections[0]; isDark: boolean; delay: number }) {
  const { ref, visible } = useReveal(0.1);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      className={`group relative overflow-hidden rounded-sm cursor-pointer ${item.span} ${item.aspect} transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Background */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: isDark
            ? `linear-gradient(135deg, #1a1a24, #2d2d3a)`
            : `linear-gradient(135deg, #e8d5b0, #f5ead6)`,
          transform: hovered ? 'scale(1.05)' : 'scale(1)',
        }}
      />

      {/* Placeholder pattern */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20">
        <div
          className="w-16 h-16 border-2 rounded-full"
          style={{ borderColor: isDark ? '#eab308' : '#ca8a04' }}
        />
      </div>

      {/* Golden glow underneath */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 transition-all duration-500"
        style={{
          background: hovered
            ? `linear-gradient(to top, ${isDark ? 'rgba(234,179,8,0.20)' : 'rgba(202,138,4,0.15)'}, transparent)`
            : 'transparent',
        }}
      />

      {/* Card lift shadow */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          boxShadow: hovered
            ? `0 20px 60px ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(202,138,4,0.2)'}, 0 0 80px ${isDark ? 'rgba(234,179,8,0.05)' : 'rgba(202,138,4,0.08)'}`
            : 'none',
          transform: hovered ? 'translateY(-8px)' : 'translateY(0)',
        }}
      />

      {/* Content overlay */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8 z-10">
        <div
          className="transition-all duration-500"
          style={{ transform: hovered ? 'translateY(0)' : 'translateY(20px)', opacity: hovered ? 1 : 0.7 }}
        >
          <span
            className={`font-body text-[10px] tracking-[0.3em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-600'}`}
          >
            {item.category}
          </span>
          <h3
            className={`font-display text-lg md:text-xl tracking-wide mt-1 ${isDark ? 'text-sand-100' : 'text-obsidian-900'}`}
          >
            {item.title}
          </h3>
          <div
            className="mt-3 overflow-hidden transition-all duration-500"
            style={{ maxHeight: hovered ? '40px' : '0', opacity: hovered ? 1 : 0 }}
          >
            <span
              className={`font-body text-xs tracking-[0.2em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-700'}`}
            >
              View Collection &rarr;
            </span>
          </div>
        </div>
      </div>

      {/* Border on hover */}
      <div
        className="absolute inset-0 transition-all duration-500 pointer-events-none"
        style={{
          border: hovered
            ? `1px solid ${isDark ? 'rgba(234,179,8,0.4)' : 'rgba(202,138,4,0.3)'}`
            : '1px solid transparent',
        }}
      />
    </div>
  );
}

function FeaturedGrid({ isDark }: { isDark: boolean }) {
  const { ref, visible } = useReveal(0.05);

  return (
    <section
      ref={ref}
      className="relative py-24 md:py-32 px-6 md:px-12"
      style={{ background: isDark ? '#0d0d14' : '#fdf8f0' }}
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Section header */}
        <div className={`mb-16 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <span className={`font-body text-[10px] tracking-[0.4em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-600'}`}>
            Curated
          </span>
          <h2
            className={`font-display tracking-[0.05em] mt-3 ${isDark ? 'text-sand-100' : 'text-obsidian-900'}`}
            style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
          >
            Featured Collection
          </h2>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 auto-rows-[280px] lg:auto-rows-[300px]">
          {collections.map((item, i) => (
            <CollectionCard key={item.title} item={item} isDark={isDark} delay={i * 100} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── 4. Pricing Tiers ───────────────────────────────────────
const tiers = [
  {
    name: 'Devotee',
    price: 10,
    features: ['3 STL sculpts monthly', 'Community Discord access', 'Monthly voting rights', 'Printable display bases'],
    accent: false,
  },
  {
    name: 'High Priest',
    price: 20,
    features: ['8 STL sculpts monthly', 'Pre-supported files', 'Early access to releases', 'Exclusive Lychee profiles', 'Behind-the-scenes content'],
    accent: true,
  },
  {
    name: 'Divine Patron',
    price: 35,
    features: ['All STLs each month', 'Pre-supported files', 'Exclusive patron-only sculpts', 'Physical print giveaways', 'Request priority queue', 'Full back-catalogue access'],
    accent: false,
  },
];

function PricingCard({ tier, isDark, delay }: { tier: typeof tiers[0]; isDark: boolean; delay: number }) {
  const { ref, visible } = useReveal(0.15);
  const [hovered, setHovered] = useState(false);

  const bg = isDark
    ? tier.accent
      ? 'rgba(234,179,8,0.06)'
      : 'rgba(26,26,36,0.60)'
    : tier.accent
      ? 'rgba(202,138,4,0.06)'
      : 'rgba(255,255,255,0.60)';

  const borderColor = hovered
    ? isDark ? 'rgba(234,179,8,0.6)' : 'rgba(202,138,4,0.5)'
    : isDark ? 'rgba(234,179,8,0.15)' : 'rgba(202,138,4,0.12)';

  return (
    <div
      ref={ref}
      className={`relative rounded-sm p-8 md:p-10 transition-all duration-700 cursor-pointer ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'
      } ${tier.accent ? 'lg:-mt-4 lg:mb-4' : ''}`}
      style={{
        transitionDelay: `${delay}ms`,
        background: bg,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: `1px solid ${borderColor}`,
        boxShadow: hovered
          ? `0 30px 80px ${isDark ? 'rgba(234,179,8,0.1)' : 'rgba(202,138,4,0.12)'}`
          : 'none',
        transform: hovered ? 'translateY(-4px)' : visible ? 'translateY(0)' : undefined,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Accent badge */}
      {tier.accent && (
        <div
          className={`absolute -top-px left-0 right-0 h-[2px]`}
          style={{ background: 'linear-gradient(to right, transparent, #eab308, transparent)' }}
        />
      )}

      {/* Tier name */}
      <span className={`font-body text-[10px] tracking-[0.4em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-600'}`}>
        {tier.name}
      </span>

      {/* Price */}
      <div className="mt-6 flex items-baseline gap-1">
        <span className={`font-display ${isDark ? 'text-sand-100' : 'text-obsidian-900'}`} style={{ fontSize: 'clamp(2.5rem, 4vw, 3.5rem)' }}>
          ${tier.price}
        </span>
        <span className={`font-body text-xs tracking-wide ${isDark ? 'text-obsidian-400' : 'text-obsidian-400'}`}>
          / month
        </span>
      </div>

      {/* Divider */}
      <div
        className="mt-6 mb-6 h-px w-full transition-all duration-500"
        style={{
          background: hovered
            ? isDark ? 'rgba(234,179,8,0.4)' : 'rgba(202,138,4,0.3)'
            : isDark ? 'rgba(234,179,8,0.1)' : 'rgba(202,138,4,0.08)',
        }}
      />

      {/* Features */}
      <ul className="space-y-3">
        {tier.features.map((f) => (
          <li key={f} className="flex items-start gap-3">
            <div
              className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
              style={{ background: isDark ? '#eab308' : '#ca8a04' }}
            />
            <span className={`font-body text-sm ${isDark ? 'text-obsidian-200' : 'text-obsidian-600'}`}>
              {f}
            </span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <button
        className={`mt-8 w-full py-3.5 font-body text-xs tracking-[0.25em] uppercase rounded-sm transition-all duration-300 cursor-pointer ${
          tier.accent
            ? isDark
              ? 'bg-gold-500 text-obsidian-950 hover:bg-gold-400'
              : 'bg-gold-600 text-white hover:bg-gold-500'
            : isDark
              ? 'border border-gold-600 text-gold-400 hover:bg-gold-500/10'
              : 'border border-gold-700 text-gold-700 hover:bg-gold-700/10'
        }`}
      >
        Join the {tier.name}
      </button>
    </div>
  );
}

function PricingSection({ isDark }: { isDark: boolean }) {
  const { ref, visible } = useReveal(0.1);

  return (
    <section
      ref={ref}
      className="relative py-24 md:py-32 px-6 md:px-12 overflow-hidden"
      style={{ background: isDark ? '#101018' : '#f5ead6' }}
    >
      {/* Decorative bg glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(234,179,8,0.04) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(202,138,4,0.05) 0%, transparent 70%)',
        }}
      />

      <div className="max-w-[1200px] mx-auto relative z-10">
        {/* Header */}
        <div className={`text-center mb-16 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <span className={`font-body text-[10px] tracking-[0.4em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-600'}`}>
            Sacred Tiers
          </span>
          <h2
            className={`font-display tracking-[0.05em] mt-3 ${isDark ? 'text-sand-100' : 'text-obsidian-900'}`}
            style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
          >
            Choose Your Path
          </h2>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
          {tiers.map((t, i) => (
            <PricingCard key={t.name} tier={t} isDark={isDark} delay={i * 150} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── 5. Process Showcase (Cinematic horizontal scroll) ──────
const processSteps = [
  { number: '01', title: 'Concept Art', desc: 'Every figure begins as a hand-drawn concept, exploring poses, expressions and mythological accuracy.' },
  { number: '02', title: 'Digital Sculpting', desc: 'Using ZBrush & Blender, we sculpt each detail with obsessive precision in high-poly digital clay.' },
  { number: '03', title: 'Print Testing', desc: 'Rigorous test prints on multiple resin printers ensure perfect supports, clean details and structural integrity.' },
  { number: '04', title: 'Delivery', desc: 'Print-ready STLs delivered in multiple formats with pre-supports, Lychee profiles and painting guides.' },
];

function ProcessSection({ isDark }: { isDark: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { ref, visible } = useReveal(0.05);

  return (
    <section
      ref={ref}
      className="relative py-24 md:py-32 overflow-hidden"
      style={{ background: isDark ? '#0d0d14' : '#fdf8f0' }}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        {/* Header */}
        <div className={`mb-12 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <span className={`font-body text-[10px] tracking-[0.4em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-600'}`}>
            The Ritual
          </span>
          <h2
            className={`font-display tracking-[0.05em] mt-3 ${isDark ? 'text-sand-100' : 'text-obsidian-900'}`}
            style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
          >
            Our Process
          </h2>
        </div>
      </div>

      {/* Horizontal scroller */}
      <div
        ref={scrollRef}
        className="flex gap-6 md:gap-8 overflow-x-auto px-6 md:px-12 pb-6 snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style>{`div::-webkit-scrollbar { display: none; }`}</style>
        {processSteps.map((step, i) => {
          const borderColor = isDark ? 'rgba(234,179,8,0.15)' : 'rgba(202,138,4,0.12)';
          return (
            <div
              key={step.number}
              className={`shrink-0 snap-center w-[85vw] md:w-[60vw] lg:w-[40vw] transition-all duration-700 ${
                visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
              }`}
              style={{ transitionDelay: `${i * 200}ms` }}
            >
              <div
                className="relative h-[400px] md:h-[500px] rounded-sm p-8 md:p-12 flex flex-col justify-between overflow-hidden group"
                style={{
                  background: isDark
                    ? 'linear-gradient(145deg, rgba(26,26,36,0.80), rgba(13,13,20,0.90))'
                    : 'linear-gradient(145deg, rgba(255,255,255,0.80), rgba(245,234,214,0.90))',
                  backdropFilter: 'blur(12px)',
                  border: `1px solid ${borderColor}`,
                }}
              >
                {/* Large bg number */}
                <span
                  className={`absolute -top-6 -right-2 font-display leading-none pointer-events-none select-none ${
                    isDark ? 'text-gold-400/5' : 'text-gold-600/5'
                  }`}
                  style={{ fontSize: 'clamp(8rem, 15vw, 14rem)' }}
                >
                  {step.number}
                </span>

                <div>
                  <span className={`font-body text-xs tracking-[0.3em] ${isDark ? 'text-gold-400' : 'text-gold-600'}`}>
                    Step {step.number}
                  </span>
                  <h3
                    className={`font-display tracking-wide mt-4 ${isDark ? 'text-sand-100' : 'text-obsidian-900'}`}
                    style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}
                  >
                    {step.title}
                  </h3>
                </div>

                <p className={`font-body text-sm md:text-base leading-relaxed max-w-md ${isDark ? 'text-obsidian-300' : 'text-obsidian-500'}`}>
                  {step.desc}
                </p>

                {/* Connector arrow */}
                {i < processSteps.length - 1 && (
                  <div
                    className={`absolute top-1/2 -right-4 md:-right-5 w-8 h-8 flex items-center justify-center z-10 ${isDark ? 'text-gold-400' : 'text-gold-600'}`}
                  >
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M4 10h12M12 5l5 5-5 5" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ─── 6. Social Proof ────────────────────────────────────────
const stats = [
  { value: 2400, suffix: '+', label: 'Active Subscribers' },
  { value: 350, suffix: '+', label: 'Sculpts Released' },
  { value: 98, suffix: '%', label: 'Satisfaction Rate' },
  { value: 12, suffix: '', label: 'Monthly Releases' },
];

const testimonials = [
  { name: 'Marcus T.', role: 'Miniature Painter', text: 'The detail on these sculpts is unreal. Every month feels like opening a treasure chest from an ancient temple.' },
  { name: 'Elena K.', role: 'Resin Printer', text: 'Pre-supported files that just work. I have tried dozens of Patreons and Bastet is in a league of its own.' },
  { name: 'David R.', role: 'Tabletop Collector', text: 'The mythological themes are executed with such artistry. These aren\'t just prints, they\'re art pieces.' },
  { name: 'Sarah L.', role: 'Commission Painter', text: 'My clients specifically request Bastet sculpts now. The stylized realism translates beautifully to painted miniatures.' },
];

function SocialProof({ isDark }: { isDark: boolean }) {
  const { ref: statsRef, visible: statsVisible } = useReveal(0.2);
  const { ref: testRef, visible: testVisible } = useReveal(0.1);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Auto-rotate testimonials
  useEffect(() => {
    const id = setInterval(() => {
      setActiveTestimonial((p) => (p + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      className="relative py-24 md:py-32 px-6 md:px-12 overflow-hidden"
      style={{ background: isDark ? '#101018' : '#f5ead6' }}
    >
      {/* Stats */}
      <div ref={statsRef} className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {stats.map((s, i) => (
            <StatItem key={s.label} stat={s} isDark={isDark} visible={statsVisible} delay={i * 100} />
          ))}
        </div>
      </div>

      {/* Divider */}
      <div
        className="max-w-[200px] mx-auto my-20 h-px"
        style={{ background: isDark ? 'rgba(234,179,8,0.2)' : 'rgba(202,138,4,0.15)' }}
      />

      {/* Testimonials */}
      <div ref={testRef} className="max-w-[900px] mx-auto">
        <div className={`text-center mb-12 transition-all duration-700 ${testVisible ? 'opacity-100' : 'opacity-0'}`}>
          <span className={`font-body text-[10px] tracking-[0.4em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-600'}`}>
            Voices of the Faithful
          </span>
        </div>

        {/* Carousel */}
        <div className="relative min-h-[250px]">
          {testimonials.map((t, i) => (
            <div
              key={t.name}
              className="absolute inset-0 flex flex-col items-center text-center transition-all duration-700"
              style={{
                opacity: i === activeTestimonial ? 1 : 0,
                transform: i === activeTestimonial ? 'translateY(0)' : 'translateY(20px)',
                pointerEvents: i === activeTestimonial ? 'auto' : 'none',
              }}
            >
              {/* Avatar */}
              <div
                className="w-14 h-14 rounded-full mb-6 flex items-center justify-center font-display text-lg"
                style={{
                  background: isDark
                    ? 'linear-gradient(135deg, rgba(234,179,8,0.15), rgba(234,179,8,0.05))'
                    : 'linear-gradient(135deg, rgba(202,138,4,0.15), rgba(202,138,4,0.05))',
                  border: `1px solid ${isDark ? 'rgba(234,179,8,0.3)' : 'rgba(202,138,4,0.2)'}`,
                  color: isDark ? '#eab308' : '#ca8a04',
                }}
              >
                {t.name.charAt(0)}
              </div>

              <p
                className={`font-accent italic text-lg md:text-xl leading-relaxed max-w-2xl ${isDark ? 'text-sand-200' : 'text-obsidian-700'}`}
              >
                &ldquo;{t.text}&rdquo;
              </p>

              <div className="mt-6">
                <span className={`font-body text-sm font-medium ${isDark ? 'text-sand-100' : 'text-obsidian-800'}`}>
                  {t.name}
                </span>
                <span className={`font-body text-xs mx-2 ${isDark ? 'text-obsidian-500' : 'text-obsidian-400'}`}>
                  /
                </span>
                <span className={`font-body text-xs tracking-wide ${isDark ? 'text-obsidian-400' : 'text-obsidian-400'}`}>
                  {t.role}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-3 mt-8">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveTestimonial(i)}
              className="w-2 h-2 rounded-full transition-all duration-300 cursor-pointer"
              style={{
                background: i === activeTestimonial
                  ? isDark ? '#eab308' : '#ca8a04'
                  : isDark ? 'rgba(234,179,8,0.2)' : 'rgba(202,138,4,0.15)',
                transform: i === activeTestimonial ? 'scale(1.3)' : 'scale(1)',
              }}
              aria-label={`Testimonial ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function StatItem({ stat, isDark, visible, delay }: { stat: typeof stats[0]; isDark: boolean; visible: boolean; delay: number }) {
  const count = useCounter(stat.value, visible);

  return (
    <div
      className={`text-center transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div
        className={`font-display ${isDark ? 'text-gold-400' : 'text-gold-600'}`}
        style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
      >
        {count.toLocaleString()}{stat.suffix}
      </div>
      <div className={`font-body text-xs tracking-[0.2em] uppercase mt-2 ${isDark ? 'text-obsidian-400' : 'text-obsidian-500'}`}>
        {stat.label}
      </div>
    </div>
  );
}

// ─── 7. Newsletter / CTA ────────────────────────────────────
function NewsletterCTA({ isDark }: { isDark: boolean }) {
  const { ref, visible } = useReveal(0.2);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (email) setSubmitted(true);
  }, [email]);

  return (
    <section
      ref={ref}
      className="relative py-32 md:py-40 px-6 md:px-12 overflow-hidden"
      style={{
        background: isDark
          ? 'linear-gradient(160deg, #1a1a24, #0d0d14 40%, rgba(234,179,8,0.08))'
          : 'linear-gradient(160deg, #f5ead6, #fdf8f0 40%, rgba(202,138,4,0.12))',
      }}
    >
      {/* Golden accent lines */}
      <div
        className="absolute top-0 left-0 w-full h-px"
        style={{ background: isDark ? 'linear-gradient(to right, transparent, rgba(234,179,8,0.3), transparent)' : 'linear-gradient(to right, transparent, rgba(202,138,4,0.2), transparent)' }}
      />

      <div className="max-w-[800px] mx-auto text-center relative z-10">
        <div className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <span className={`font-body text-[10px] tracking-[0.4em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-600'}`}>
            Join the Pantheon
          </span>

          <h2
            className={`font-display tracking-[0.03em] mt-6 ${isDark ? 'text-sand-100' : 'text-obsidian-900'}`}
            style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}
          >
            Begin Your<br />
            <span className={isDark ? 'text-gold-400' : 'text-gold-600'}>Sacred Journey</span>
          </h2>

          <p className={`font-body text-sm md:text-base leading-relaxed mt-6 max-w-lg mx-auto ${isDark ? 'text-obsidian-300' : 'text-obsidian-500'}`}>
            Subscribe for early access announcements, exclusive reveals and behind-the-scenes
            content from our studio.
          </p>
        </div>

        {/* Form */}
        <div className={`mt-12 transition-all duration-700 delay-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {!submitted ? (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className={`flex-1 px-5 py-3.5 rounded-sm font-body text-sm tracking-wide outline-none transition-all duration-300 ${
                  isDark
                    ? 'bg-obsidian-900/60 text-sand-100 placeholder-obsidian-500 border border-gold-600/20 focus:border-gold-400/50'
                    : 'bg-white/60 text-obsidian-900 placeholder-obsidian-400 border border-gold-700/15 focus:border-gold-600/40'
                }`}
                style={{ backdropFilter: 'blur(12px)' }}
              />
              <button
                type="submit"
                className={`px-8 py-3.5 rounded-sm font-body text-xs tracking-[0.25em] uppercase transition-all duration-300 cursor-pointer shrink-0 ${
                  isDark
                    ? 'bg-gold-500 text-obsidian-950 hover:bg-gold-400'
                    : 'bg-gold-600 text-white hover:bg-gold-500'
                }`}
              >
                Subscribe
              </button>
            </form>
          ) : (
            <div className={`font-accent italic text-lg ${isDark ? 'text-gold-400' : 'text-gold-600'}`}>
              Welcome to the Pantheon. Watch your inbox.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── 8. Footer ──────────────────────────────────────────────
function Footer({ isDark }: { isDark: boolean }) {
  const links = [
    { href: '/1', label: 'Design I' },
    { href: '/2', label: 'Design II' },
    { href: '/3', label: 'Design III' },
    { href: '/4', label: 'Design IV' },
    { href: '/5', label: 'Design V' },
  ];

  return (
    <footer
      className="relative px-6 md:px-12"
      style={{ background: isDark ? '#0d0d14' : '#fdf8f0' }}
    >
      {/* Top separator */}
      <div
        className="h-px w-full"
        style={{ background: isDark ? 'rgba(234,179,8,0.15)' : 'rgba(202,138,4,0.1)' }}
      />

      <div className="max-w-[1440px] mx-auto py-16 md:py-20">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo */}
          <div>
            <span className={`font-display text-xl tracking-[0.3em] uppercase ${isDark ? 'text-gold-400' : 'text-gold-700'}`}>
              Bastet Figures
            </span>
          </div>

          {/* Links */}
          <div className="flex flex-wrap justify-center gap-6 md:gap-8">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={`font-body text-xs tracking-[0.15em] transition-colors duration-300 ${
                  isDark ? 'text-obsidian-400 hover:text-gold-400' : 'text-obsidian-400 hover:text-gold-700'
                }`}
              >
                {l.label}
              </a>
            ))}
          </div>

          {/* Socials placeholder */}
          <div className="flex gap-4">
            {['Patreon', 'Discord', 'Instagram'].map((s) => (
              <span
                key={s}
                className={`font-body text-[10px] tracking-[0.2em] uppercase cursor-pointer transition-colors duration-300 ${
                  isDark ? 'text-obsidian-500 hover:text-gold-400' : 'text-obsidian-400 hover:text-gold-700'
                }`}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom separator */}
        <div
          className="h-px w-full mt-12 mb-8"
          style={{ background: isDark ? 'rgba(234,179,8,0.08)' : 'rgba(202,138,4,0.06)' }}
        />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className={`font-body text-[11px] tracking-wide ${isDark ? 'text-obsidian-600' : 'text-obsidian-300'}`}>
            &copy; {new Date().getFullYear()} Bastet Figures. All rights reserved.
          </p>
          <p className={`font-body text-[11px] tracking-wide ${isDark ? 'text-obsidian-600' : 'text-obsidian-300'}`}>
            Crafted with divine inspiration
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── Main Page Component ────────────────────────────────────
export default function Design4() {
  const { isDark, toggle } = useDarkMode();

  return (
    <div
      className={`min-h-screen transition-colors duration-700 ${isDark ? 'bg-obsidian-950 text-sand-100' : 'bg-sand-50 text-obsidian-900'}`}
    >
      <Nav isDark={isDark} toggle={toggle} />
      <Hero isDark={isDark} />
      <BrandStatement isDark={isDark} />
      <FeaturedGrid isDark={isDark} />
      <PricingSection isDark={isDark} />
      <ProcessSection isDark={isDark} />
      <SocialProof isDark={isDark} />
      <NewsletterCTA isDark={isDark} />
      <Footer isDark={isDark} />
    </div>
  );
}
