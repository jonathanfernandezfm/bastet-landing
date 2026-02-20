import { useState, useEffect, useRef, useCallback } from 'react';
import { useDarkMode } from '../hooks/useDarkMode';

/* ───────────────────────── tiny helpers ───────────────────────── */

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}

/* ───────────────────────── Sand Particles ───────────────────────── */

function SandParticles({ count = 40, isDark }: { count?: number; isDark: boolean }) {
  const [particles] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 12,
      duration: 8 + Math.random() * 14,
      size: 1 + Math.random() * 3,
      opacity: 0.15 + Math.random() * 0.35,
      startY: Math.random() * 100,
    })),
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.left}%`,
            top: `${p.startY}%`,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
            backgroundColor: isDark ? '#d4b882' : '#c49e5c',
            animation: `sandDrift ${p.duration}s ${p.delay}s linear infinite`,
          }}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── Water Ripple ───────────────────────── */

function WaterRipple({ isDark, className = '' }: { isDark: boolean; className?: string }) {
  return (
    <div
      className={cn('pointer-events-none overflow-hidden', className)}
      aria-hidden="true"
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="absolute left-1/2 top-1/2 rounded-full border"
          style={{
            width: 60 + i * 40,
            height: 20 + i * 14,
            marginLeft: -(30 + i * 20),
            marginTop: -(10 + i * 7),
            borderColor: isDark
              ? `rgba(212,184,130,${0.18 - i * 0.05})`
              : `rgba(234,179,8,${0.22 - i * 0.06})`,
            animation: `rippleExpand 3s ${i * 0.6}s ease-out infinite`,
          }}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── Heat Shimmer Text ───────────────────────── */

function ShimmerText({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn('inline-block', className)}
      style={{ animation: 'heatShimmer 4s ease-in-out infinite' }}
    >
      {children}
    </span>
  );
}

/* ───────────────────────── Navigation ───────────────────────── */

function Navigation({
  isDark,
  toggle,
}: {
  isDark: boolean;
  toggle: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const bg = scrolled
    ? isDark
      ? 'bg-obsidian-950/90 backdrop-blur-md'
      : 'bg-sand-50/90 backdrop-blur-md'
    : 'bg-transparent';

  const links = [
    { label: 'Design 1', href: '/1' },
    { label: 'Design 2', href: '/2' },
    { label: 'Design 3', href: '/3' },
    { label: 'Design 4', href: '/4' },
    { label: 'Design 5', href: '/5' },
  ];

  return (
    <nav
      className={cn(
        'fixed top-0 right-0 left-0 z-50 transition-all duration-500',
        bg,
        scrolled ? 'shadow-lg' : '',
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <a
          href="/3"
          className={cn(
            'font-display text-xl font-bold tracking-widest',
            isDark ? 'text-gold-400' : 'text-gold-700',
          )}
        >
          BASTET
        </a>

        {/* Desktop Links */}
        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={cn(
                'font-body text-sm tracking-wide transition-colors duration-300',
                isDark
                  ? 'text-sand-300 hover:text-gold-400'
                  : 'text-sand-700 hover:text-gold-600',
              )}
            >
              {l.label}
            </a>
          ))}

          {/* Dark Mode Toggle */}
          <button
            onClick={toggle}
            aria-label="Toggle dark mode"
            className={cn(
              'relative flex h-8 w-14 items-center rounded-full p-1 transition-colors duration-500',
              isDark ? 'bg-obsidian-700' : 'bg-sand-300',
            )}
          >
            <span
              className={cn(
                'flex h-6 w-6 items-center justify-center rounded-full shadow-md transition-transform duration-500',
                isDark
                  ? 'translate-x-6 bg-obsidian-900'
                  : 'translate-x-0 bg-gold-400',
              )}
            >
              {isDark ? (
                <svg className="h-3.5 w-3.5 text-gold-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.003 8.003 0 1010.586 10.586z" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </span>
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className={cn('md:hidden', isDark ? 'text-sand-200' : 'text-sand-800')}
          aria-label="Toggle menu"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div
          className={cn(
            'px-6 pb-6 md:hidden',
            isDark ? 'bg-obsidian-950/95 backdrop-blur-md' : 'bg-sand-50/95 backdrop-blur-md',
          )}
        >
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={cn(
                'block py-2 font-body text-sm tracking-wide',
                isDark ? 'text-sand-300' : 'text-sand-700',
              )}
            >
              {l.label}
            </a>
          ))}
          <button
            onClick={toggle}
            className={cn(
              'mt-2 rounded-lg px-4 py-2 text-sm font-medium',
              isDark
                ? 'bg-obsidian-800 text-gold-400'
                : 'bg-sand-200 text-gold-700',
            )}
          >
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      )}
    </nav>
  );
}

/* ───────────────────────── Hero Section ───────────────────────── */

function HeroSection({ isDark }: { isDark: boolean }) {
  return (
    <section className="relative min-h-screen overflow-hidden">
      {/* Sky gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'linear-gradient(180deg, #1a1024 0%, #2d1b3d 25%, #4a2040 40%, #7a3a30 60%, #2e2210 100%)'
            : 'linear-gradient(180deg, #87CEEB 0%, #f0d080 35%, #f5c040 55%, #e8a020 70%, #d4b882 100%)',
        }}
      />

      {/* Sun */}
      <div className="absolute top-[12%] left-1/2 -translate-x-1/2">
        <div
          className="relative rounded-full"
          style={{
            width: 180,
            height: 180,
            background: isDark
              ? 'radial-gradient(circle, #e8a040 0%, #c07020 40%, transparent 70%)'
              : 'radial-gradient(circle, #fff8e0 0%, #fde047 30%, #facc15 50%, transparent 70%)',
            boxShadow: isDark
              ? '0 0 120px 60px rgba(232,160,64,0.3), 0 0 250px 120px rgba(192,112,32,0.15)'
              : '0 0 120px 60px rgba(253,224,71,0.4), 0 0 250px 120px rgba(250,204,21,0.2)',
            animation: 'sunPulse 6s ease-in-out infinite',
          }}
        />
        {/* Sun rays */}
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-1/2 origin-bottom"
            style={{
              width: 2,
              height: 200,
              marginLeft: -1,
              marginTop: -200,
              transform: `rotate(${i * 30}deg)`,
              background: isDark
                ? `linear-gradient(to top, rgba(232,160,64,0.15), transparent)`
                : `linear-gradient(to top, rgba(253,224,71,0.2), transparent)`,
              animation: `rayPulse 4s ${i * 0.3}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      {/* Heat haze overlay */}
      <div
        className="absolute inset-0"
        style={{
          animation: 'heatHaze 8s ease-in-out infinite',
          background: isDark
            ? 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(212,184,130,0.02) 3px, rgba(212,184,130,0.02) 6px)'
            : 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.04) 3px, rgba(255,255,255,0.04) 6px)',
        }}
      />

      {/* Sand dunes - background layer */}
      <div className="absolute bottom-0 left-0 right-0" style={{ height: '45%' }}>
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="absolute bottom-0 h-full w-full">
          <path
            d="M0,200 C200,100 400,250 600,180 C800,110 1000,280 1200,160 C1350,100 1400,180 1440,150 L1440,400 L0,400 Z"
            fill={isDark ? '#2e2210' : '#e8d5b0'}
            opacity={0.6}
          />
          <path
            d="M0,260 C150,200 350,300 550,230 C750,160 950,320 1150,220 C1300,160 1400,240 1440,200 L1440,400 L0,400 Z"
            fill={isDark ? '#3e3018' : '#d4b882'}
            opacity={0.8}
          />
          <path
            d="M0,310 C120,270 300,350 500,290 C700,230 900,360 1100,280 C1250,230 1380,310 1440,270 L1440,400 L0,400 Z"
            fill={isDark ? '#4e3a1a' : '#c49e5c'}
          />
        </svg>
      </div>

      {/* Oasis reflection pool */}
      <div
        className="absolute bottom-[8%] left-1/2 -translate-x-1/2"
        style={{
          width: 320,
          height: 50,
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(ellipse, rgba(100,140,180,0.3) 0%, rgba(212,184,130,0.15) 40%, transparent 70%)'
            : 'radial-gradient(ellipse, rgba(135,206,235,0.4) 0%, rgba(253,224,71,0.2) 40%, transparent 70%)',
          animation: 'poolShimmer 5s ease-in-out infinite',
        }}
      >
        <WaterRipple isDark={isDark} className="absolute inset-0" />
      </div>

      <SandParticles isDark={isDark} count={35} />

      {/* Title content */}
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 pt-20">
        <ShimmerText
          className={cn(
            'font-display text-5xl font-bold tracking-[0.3em] sm:text-7xl md:text-8xl lg:text-9xl',
            isDark ? 'text-gold-400' : 'text-gold-700',
          )}
        >
          BASTET
        </ShimmerText>
        <ShimmerText
          className={cn(
            'mt-2 font-display text-2xl tracking-[0.5em] sm:text-3xl md:text-4xl',
            isDark ? 'text-sand-300' : 'text-sand-600',
          )}
        >
          FIGURES
        </ShimmerText>
        <p
          className={cn(
            'mt-8 max-w-lg text-center font-accent text-lg italic sm:text-xl',
            isDark ? 'text-sand-400' : 'text-sand-600',
          )}
          style={{ animation: 'fadeInUp 1.5s 0.5s both' }}
        >
          Premium 3D sculpts, emerging from the sands of imagination
        </p>
        <a
          href="#pricing"
          className={cn(
            'group relative mt-10 inline-flex items-center gap-2 overflow-hidden rounded-full px-8 py-4 font-display text-sm tracking-widest uppercase transition-all duration-500',
            isDark
              ? 'bg-gold-700/80 text-sand-100 hover:bg-gold-600 hover:shadow-[0_0_40px_rgba(234,179,8,0.3)]'
              : 'bg-gold-500 text-white hover:bg-gold-600 hover:shadow-[0_0_40px_rgba(234,179,8,0.4)]',
          )}
          style={{ animation: 'fadeInUp 1.5s 0.8s both' }}
        >
          Discover the Oasis
          <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </a>
      </div>
    </section>
  );
}

/* ───────────────────────── Value Proposition ───────────────────────── */

const VALUE_CARDS = [
  {
    title: 'Monthly Sculpts',
    desc: 'Fresh, hand-crafted 3D sculpts delivered every month like water to the desert.',
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'Multiple Versions',
    desc: 'Every sculpt comes in multiple poses and variants, like mirages taking form.',
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: 'Pre-Supported Files',
    desc: 'Ready to print. No prep needed. Just slice and let the resin flow.',
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
];

function ValueProposition({ isDark }: { isDark: boolean }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.2 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={cn(
        'relative overflow-hidden py-24 sm:py-32',
        isDark
          ? 'bg-gradient-to-b from-[#2e2210] to-obsidian-900'
          : 'bg-gradient-to-b from-sand-200 to-sand-100',
      )}
    >
      <SandParticles isDark={isDark} count={20} />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <h2
          className={cn(
            'text-center font-display text-3xl font-bold tracking-wider sm:text-4xl md:text-5xl',
            isDark ? 'text-gold-400' : 'text-gold-700',
          )}
        >
          An Oasis of Art
        </h2>
        <p
          className={cn(
            'mx-auto mt-4 max-w-2xl text-center font-accent text-lg italic',
            isDark ? 'text-sand-400' : 'text-sand-600',
          )}
        >
          Every month, a new collection rises from the desert sands
        </p>

        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {VALUE_CARDS.map((card, i) => (
            <div
              key={card.title}
              className="relative"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(40px)',
                transition: `all 0.8s ${i * 0.2}s cubic-bezier(0.16,1,0.3,1)`,
              }}
            >
              {/* Card */}
              <div
                className={cn(
                  'relative rounded-2xl p-8 transition-all duration-500 hover:-translate-y-2',
                  isDark
                    ? 'bg-obsidian-800/60 shadow-[0_8px_30px_rgba(0,0,0,0.4)] backdrop-blur-sm hover:shadow-[0_16px_50px_rgba(234,179,8,0.1)]'
                    : 'bg-white/70 shadow-[0_8px_30px_rgba(196,158,92,0.15)] backdrop-blur-sm hover:shadow-[0_16px_50px_rgba(196,158,92,0.25)]',
                )}
              >
                <div
                  className={cn(
                    'mb-5 inline-flex items-center justify-center rounded-xl p-3',
                    isDark
                      ? 'bg-gold-700/20 text-gold-400'
                      : 'bg-gold-100 text-gold-600',
                  )}
                >
                  {card.icon}
                </div>
                <h3
                  className={cn(
                    'font-display text-xl font-semibold tracking-wide',
                    isDark ? 'text-sand-100' : 'text-sand-800',
                  )}
                >
                  {card.title}
                </h3>
                <p
                  className={cn(
                    'mt-3 font-body text-sm leading-relaxed',
                    isDark ? 'text-sand-400' : 'text-sand-600',
                  )}
                >
                  {card.desc}
                </p>
              </div>

              {/* Water reflection underneath */}
              <div
                className="mx-auto mt-1 overflow-hidden rounded-b-2xl"
                style={{
                  height: 32,
                  width: '85%',
                  background: isDark
                    ? 'linear-gradient(180deg, rgba(42,42,58,0.4) 0%, transparent 100%)'
                    : 'linear-gradient(180deg, rgba(196,158,92,0.12) 0%, transparent 100%)',
                  filter: 'blur(2px)',
                  transform: 'scaleY(-1) scaleX(0.95)',
                  opacity: 0.6,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Gallery Carousel ───────────────────────── */

const GALLERY_ITEMS = [
  { title: 'Anubis Guardian', tag: 'Fantasy', color: '#c49e5c' },
  { title: 'Desert Sorceress', tag: 'Character', color: '#b08640' },
  { title: 'Sphinx Warrior', tag: 'Creature', color: '#d4b882' },
  { title: 'Scarab Knight', tag: 'Armor', color: '#a16207' },
  { title: 'Sand Wraith', tag: 'Monster', color: '#8e6a2f' },
  { title: 'Oasis Nymph', tag: 'Character', color: '#c49e5c' },
  { title: 'Dune Colossus', tag: 'Creature', color: '#b08640' },
  { title: 'Golden Pharaoh', tag: 'Fantasy', color: '#d4b882' },
];

function GalleryCarousel({ isDark }: { isDark: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();
    return () => el.removeEventListener('scroll', checkScroll);
  }, [checkScroll]);

  const scroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -340 : 340, behavior: 'smooth' });
  };

  return (
    <section
      className={cn(
        'relative overflow-hidden py-24 sm:py-32',
        isDark
          ? 'bg-obsidian-900'
          : 'bg-sand-100',
      )}
    >
      <SandParticles isDark={isDark} count={15} />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <h2
          className={cn(
            'text-center font-display text-3xl font-bold tracking-wider sm:text-4xl md:text-5xl',
            isDark ? 'text-gold-400' : 'text-gold-700',
          )}
        >
          Gallery of Sands
        </h2>
        <p
          className={cn(
            'mx-auto mt-4 max-w-xl text-center font-accent text-lg italic',
            isDark ? 'text-sand-400' : 'text-sand-600',
          )}
        >
          A glimpse of the treasures hidden within the dunes
        </p>

        {/* Scroll buttons */}
        <div className="relative mt-12">
          {canScrollLeft && (
            <button
              onClick={() => scroll('left')}
              className={cn(
                'absolute -left-3 top-1/2 z-20 -translate-y-1/2 rounded-full p-3 shadow-lg transition-all duration-300 hover:scale-110 sm:left-0',
                isDark
                  ? 'bg-obsidian-800 text-gold-400 hover:bg-obsidian-700'
                  : 'bg-white text-gold-600 hover:bg-sand-50',
              )}
              aria-label="Scroll left"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          {canScrollRight && (
            <button
              onClick={() => scroll('right')}
              className={cn(
                'absolute -right-3 top-1/2 z-20 -translate-y-1/2 rounded-full p-3 shadow-lg transition-all duration-300 hover:scale-110 sm:right-0',
                isDark
                  ? 'bg-obsidian-800 text-gold-400 hover:bg-obsidian-700'
                  : 'bg-white text-gold-600 hover:bg-sand-50',
              )}
              aria-label="Scroll right"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}

          {/* Cards row */}
          <div
            ref={scrollRef}
            className="no-scrollbar flex gap-6 overflow-x-auto px-2 pb-4 pt-2 snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none' }}
          >
            {GALLERY_ITEMS.map((item, i) => (
              <div
                key={item.title}
                className="group flex-shrink-0 snap-start"
                style={{ width: 280 }}
              >
                <div
                  className={cn(
                    'relative overflow-hidden rounded-2xl transition-all duration-500 group-hover:-translate-y-3 group-hover:shadow-2xl',
                    isDark
                      ? 'bg-obsidian-800 shadow-lg'
                      : 'bg-white shadow-md',
                  )}
                  style={{
                    border: `2px solid ${isDark ? 'rgba(78,58,26,0.6)' : 'rgba(212,184,130,0.5)'}`,
                  }}
                >
                  {/* Placeholder image area */}
                  <div
                    className="relative flex h-64 items-center justify-center overflow-hidden"
                    style={{
                      background: isDark
                        ? `linear-gradient(135deg, ${item.color}15, ${item.color}08)`
                        : `linear-gradient(135deg, ${item.color}20, ${item.color}10)`,
                    }}
                  >
                    {/* Sand texture pattern */}
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage: `radial-gradient(circle at ${20 + i * 10}% ${30 + i * 8}%, ${item.color} 1px, transparent 1px)`,
                        backgroundSize: '20px 20px',
                      }}
                    />
                    <svg
                      className={cn(
                        'h-20 w-20 transition-transform duration-500 group-hover:scale-110',
                        isDark ? 'text-gold-600/40' : 'text-gold-400/50',
                      )}
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>

                    {/* Tag */}
                    <span
                      className={cn(
                        'absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-medium',
                        isDark
                          ? 'bg-gold-700/30 text-gold-300'
                          : 'bg-gold-100 text-gold-700',
                      )}
                    >
                      {item.tag}
                    </span>
                  </div>

                  {/* Card info */}
                  <div className="p-5">
                    <h3
                      className={cn(
                        'font-display text-lg font-semibold tracking-wide',
                        isDark ? 'text-sand-100' : 'text-sand-800',
                      )}
                    >
                      {item.title}
                    </h3>
                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span
                        className={cn(
                          'text-xs font-body',
                          isDark ? 'text-sand-500' : 'text-sand-500',
                        )}
                      >
                        STL + Pre-Supported
                      </span>
                    </div>
                  </div>

                  {/* Gold accent line at bottom */}
                  <div
                    className="h-1 w-full transition-all duration-500 group-hover:h-1.5"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${item.color}, transparent)`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Pricing Tiers ───────────────────────── */

const TIERS = [
  {
    name: 'Wanderer',
    price: 10,
    stls: '3 STLs',
    features: [
      '3 unique sculpts monthly',
      'Base versions included',
      'Commercial license',
      'Discord community access',
    ],
    accent: '#c49e5c',
  },
  {
    name: 'Desert Rose',
    price: 20,
    stls: '8 STLs + Pre-Supported',
    popular: true,
    features: [
      '8 sculpts with variants',
      'Pre-supported files',
      'Commercial license',
      'Early access previews',
      'Monthly vote on designs',
    ],
    accent: '#eab308',
  },
  {
    name: 'Oasis Guardian',
    price: 35,
    stls: 'All STLs + Exclusive',
    features: [
      'Every sculpt we create',
      'Pre-supported files',
      'Exclusive guardian sculpts',
      'Priority support',
      'Behind-the-scenes content',
      'Name in credits',
    ],
    accent: '#facc15',
  },
];

function PricingSection({ isDark }: { isDark: boolean }) {
  const [visible, setVisible] = useState(false);
  const [hoveredTier, setHoveredTier] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="pricing"
      className={cn(
        'relative overflow-hidden py-24 sm:py-32',
        isDark
          ? 'bg-gradient-to-b from-obsidian-900 via-[#1a1824] to-obsidian-950'
          : 'bg-gradient-to-b from-sand-100 via-sand-50 to-white',
      )}
    >
      <SandParticles isDark={isDark} count={18} />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <h2
          className={cn(
            'text-center font-display text-3xl font-bold tracking-wider sm:text-4xl md:text-5xl',
            isDark ? 'text-gold-400' : 'text-gold-700',
          )}
        >
          Choose Your Path
        </h2>
        <p
          className={cn(
            'mx-auto mt-4 max-w-xl text-center font-accent text-lg italic',
            isDark ? 'text-sand-400' : 'text-sand-600',
          )}
        >
          From wandering traveler to guardian of the oasis
        </p>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {TIERS.map((tier, i) => {
            const isHovered = hoveredTier === i;
            return (
              <div
                key={tier.name}
                className="relative"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? 'translateY(0)' : 'translateY(60px)',
                  transition: `all 0.8s ${i * 0.15}s cubic-bezier(0.16,1,0.3,1)`,
                }}
                onMouseEnter={() => setHoveredTier(i)}
                onMouseLeave={() => setHoveredTier(null)}
              >
                {tier.popular && (
                  <div
                    className={cn(
                      'absolute -top-4 left-1/2 z-10 -translate-x-1/2 rounded-full px-5 py-1 font-display text-xs tracking-widest uppercase',
                      isDark
                        ? 'bg-gold-600 text-obsidian-950'
                        : 'bg-gold-500 text-white',
                    )}
                  >
                    Most Popular
                  </div>
                )}

                <div
                  className={cn(
                    'relative overflow-hidden rounded-3xl p-8 transition-all duration-500',
                    tier.popular
                      ? isDark
                        ? 'bg-obsidian-800/80 ring-2 ring-gold-600/50'
                        : 'bg-white ring-2 ring-gold-400/60'
                      : isDark
                        ? 'bg-obsidian-800/50'
                        : 'bg-white/80',
                    isHovered ? '-translate-y-2 shadow-2xl' : 'shadow-lg',
                  )}
                >
                  {/* Oasis pool background effect */}
                  <div
                    className="absolute inset-x-0 bottom-0 transition-all duration-700"
                    style={{
                      height: isHovered ? '30%' : '8%',
                      background: `linear-gradient(to top, ${tier.accent}${isDark ? '15' : '12'}, transparent)`,
                    }}
                  />

                  {/* Ripple on hover */}
                  {isHovered && (
                    <div className="absolute inset-x-0 bottom-4">
                      <WaterRipple isDark={isDark} className="relative h-8" />
                    </div>
                  )}

                  <div className="relative z-10">
                    <h3
                      className={cn(
                        'font-display text-2xl font-bold tracking-wide',
                        isDark ? 'text-sand-100' : 'text-sand-800',
                      )}
                    >
                      {tier.name}
                    </h3>

                    <div className="mt-4 flex items-baseline gap-1">
                      <span
                        className="font-display text-5xl font-bold"
                        style={{ color: tier.accent }}
                      >
                        ${tier.price}
                      </span>
                      <span
                        className={cn(
                          'text-sm',
                          isDark ? 'text-sand-500' : 'text-sand-500',
                        )}
                      >
                        /month
                      </span>
                    </div>

                    <p
                      className={cn(
                        'mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium',
                        isDark
                          ? 'bg-gold-700/20 text-gold-300'
                          : 'bg-gold-100 text-gold-700',
                      )}
                    >
                      {tier.stls}
                    </p>

                    <ul className="mt-6 space-y-3">
                      {tier.features.map((f) => (
                        <li key={f} className="flex items-start gap-3">
                          <svg
                            className="mt-0.5 h-5 w-5 flex-shrink-0"
                            style={{ color: tier.accent }}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span
                            className={cn(
                              'text-sm',
                              isDark ? 'text-sand-300' : 'text-sand-700',
                            )}
                          >
                            {f}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <button
                      className={cn(
                        'mt-8 w-full rounded-xl py-3 font-display text-sm tracking-widest uppercase transition-all duration-300',
                        tier.popular
                          ? isDark
                            ? 'bg-gold-600 text-obsidian-950 hover:bg-gold-500 hover:shadow-[0_0_30px_rgba(234,179,8,0.3)]'
                            : 'bg-gold-500 text-white hover:bg-gold-600 hover:shadow-[0_0_30px_rgba(234,179,8,0.3)]'
                          : isDark
                            ? 'border border-sand-700 text-sand-200 hover:border-gold-600 hover:text-gold-400'
                            : 'border border-sand-300 text-sand-700 hover:border-gold-500 hover:text-gold-600',
                      )}
                    >
                      Join Now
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

/* ───────────────────────── How It Works ───────────────────────── */

const STEPS = [
  {
    num: '01',
    title: 'Subscribe',
    desc: 'Choose your tier and join the caravan',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    num: '02',
    title: 'Download',
    desc: 'Access your STL files from the vault',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
    ),
  },
  {
    num: '03',
    title: 'Print',
    desc: 'Slice and bring the sculpts to life',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
  },
  {
    num: '04',
    title: 'Enjoy',
    desc: 'Paint, display, and share your art',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    ),
  },
];

function HowItWorks({ isDark }: { isDark: boolean }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.2 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={cn(
        'relative overflow-hidden py-24 sm:py-32',
        isDark
          ? 'bg-obsidian-950'
          : 'bg-white',
      )}
    >
      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <h2
          className={cn(
            'text-center font-display text-3xl font-bold tracking-wider sm:text-4xl md:text-5xl',
            isDark ? 'text-gold-400' : 'text-gold-700',
          )}
        >
          The Journey
        </h2>
        <p
          className={cn(
            'mx-auto mt-4 max-w-xl text-center font-accent text-lg italic',
            isDark ? 'text-sand-400' : 'text-sand-600',
          )}
        >
          Four simple steps from sand to sculpture
        </p>

        <div className="relative mt-16">
          {/* Connecting line */}
          <div
            className="absolute top-16 right-0 left-0 hidden h-0.5 md:block"
            style={{
              background: isDark
                ? 'linear-gradient(90deg, transparent 5%, rgba(196,158,92,0.3) 20%, rgba(234,179,8,0.4) 50%, rgba(196,158,92,0.3) 80%, transparent 95%)'
                : 'linear-gradient(90deg, transparent 5%, rgba(196,158,92,0.3) 20%, rgba(196,158,92,0.5) 50%, rgba(196,158,92,0.3) 80%, transparent 95%)',
              animation: visible ? 'flowLine 3s ease-out forwards' : 'none',
            }}
          />

          {/* Flowing sand dots on the line */}
          {visible && (
            <div className="absolute top-[60px] right-0 left-0 hidden md:block" aria-hidden="true">
              {[0, 1, 2].map((d) => (
                <span
                  key={d}
                  className="absolute rounded-full"
                  style={{
                    width: 6,
                    height: 6,
                    backgroundColor: isDark ? '#d4b882' : '#c49e5c',
                    opacity: 0.6,
                    animation: `sandFlowDot 4s ${d * 1.2}s ease-in-out infinite`,
                  }}
                />
              ))}
            </div>
          )}

          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            {STEPS.map((step, i) => (
              <div
                key={step.num}
                className="relative text-center"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? 'translateY(0)' : 'translateY(30px)',
                  transition: `all 0.7s ${i * 0.15 + 0.3}s cubic-bezier(0.16,1,0.3,1)`,
                }}
              >
                {/* Circle */}
                <div
                  className={cn(
                    'relative mx-auto flex h-20 w-20 items-center justify-center rounded-full transition-all duration-500',
                    isDark
                      ? 'bg-obsidian-800 text-gold-400 shadow-[0_0_20px_rgba(234,179,8,0.1)]'
                      : 'bg-sand-100 text-gold-600 shadow-[0_4px_15px_rgba(196,158,92,0.2)]',
                  )}
                >
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      border: `2px solid ${isDark ? 'rgba(212,184,130,0.3)' : 'rgba(196,158,92,0.4)'}`,
                    }}
                  />
                  {step.icon}
                </div>

                <span
                  className={cn(
                    'mt-4 block font-display text-xs tracking-[0.3em]',
                    isDark ? 'text-gold-600' : 'text-gold-400',
                  )}
                >
                  {step.num}
                </span>

                <h3
                  className={cn(
                    'mt-2 font-display text-lg font-semibold tracking-wide',
                    isDark ? 'text-sand-100' : 'text-sand-800',
                  )}
                >
                  {step.title}
                </h3>
                <p
                  className={cn(
                    'mt-2 text-sm leading-relaxed',
                    isDark ? 'text-sand-500' : 'text-sand-500',
                  )}
                >
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ Section ───────────────────────── */

const FAQS = [
  {
    q: 'What file formats do you provide?',
    a: 'All sculpts are delivered as high-quality STL files, optimized for resin printing. Pre-supported versions come with tested support structures ready to slice.',
  },
  {
    q: 'Can I use these commercially?',
    a: 'Yes! All tiers include a commercial license. You may print and sell physical copies of the sculpts. Digital redistribution of the files is not permitted.',
  },
  {
    q: 'When are new sculpts released?',
    a: 'New collections drop on the 1st of every month. Desert Rose and Oasis Guardian tiers get early access previews a week before release.',
  },
  {
    q: 'What scale are the models?',
    a: 'Our sculpts are designed for 32mm tabletop scale by default, but STL files can be freely scaled to any size you need for your printer.',
  },
  {
    q: 'Do I keep access to past releases?',
    a: 'You have access to all releases during your active subscription. We recommend downloading each month\'s files when they release.',
  },
  {
    q: 'What resin printers are compatible?',
    a: 'Our files work with all consumer resin printers. Pre-supported files are optimized for standard LCD/MSLA printers with 0.05mm layer height.',
  },
];

function FAQSection({ isDark }: { isDark: boolean }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      className={cn(
        'relative overflow-hidden py-24 sm:py-32',
        isDark
          ? 'bg-gradient-to-b from-obsidian-950 to-[#1a1620]'
          : 'bg-gradient-to-b from-white to-sand-100',
      )}
    >
      {/* Sand dune decoration at top */}
      <div className="absolute top-0 left-0 right-0 h-16 overflow-hidden">
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute bottom-0 w-full">
          <path
            d="M0,60 C360,20 720,50 1080,25 C1260,12 1380,40 1440,30 L1440,0 L0,0 Z"
            fill={isDark ? '#0d0d14' : '#ffffff'}
          />
        </svg>
      </div>

      <SandParticles isDark={isDark} count={12} />

      <div className="relative z-10 mx-auto max-w-3xl px-6">
        <h2
          className={cn(
            'text-center font-display text-3xl font-bold tracking-wider sm:text-4xl md:text-5xl',
            isDark ? 'text-gold-400' : 'text-gold-700',
          )}
        >
          Ancient Wisdom
        </h2>
        <p
          className={cn(
            'mx-auto mt-4 max-w-xl text-center font-accent text-lg italic',
            isDark ? 'text-sand-400' : 'text-sand-600',
          )}
        >
          Answers etched in stone, unearthed from the sands
        </p>

        <div className="mt-12 space-y-4">
          {FAQS.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className={cn(
                  'overflow-hidden rounded-2xl transition-all duration-500',
                  isDark
                    ? 'bg-obsidian-800/50'
                    : 'bg-sand-50/80',
                  isOpen
                    ? isDark
                      ? 'shadow-[0_4px_20px_rgba(234,179,8,0.08)]'
                      : 'shadow-[0_4px_20px_rgba(196,158,92,0.15)]'
                    : '',
                )}
                style={{
                  border: `1px solid ${
                    isOpen
                      ? isDark
                        ? 'rgba(212,184,130,0.3)'
                        : 'rgba(196,158,92,0.4)'
                      : isDark
                        ? 'rgba(42,42,58,0.5)'
                        : 'rgba(212,184,130,0.25)'
                  }`,
                }}
              >
                {/* Stone texture top edge */}
                <div
                  className="h-1 w-full"
                  style={{
                    background: isDark
                      ? 'linear-gradient(90deg, rgba(78,58,26,0.4), rgba(110,81,36,0.6), rgba(78,58,26,0.4))'
                      : 'linear-gradient(90deg, rgba(212,184,130,0.3), rgba(196,158,92,0.5), rgba(212,184,130,0.3))',
                  }}
                />

                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="flex w-full items-center justify-between px-6 py-5 text-left"
                >
                  <span
                    className={cn(
                      'font-display text-base font-semibold tracking-wide sm:text-lg',
                      isDark ? 'text-sand-100' : 'text-sand-800',
                    )}
                  >
                    {faq.q}
                  </span>
                  <svg
                    className={cn(
                      'ml-4 h-5 w-5 flex-shrink-0 transition-transform duration-500',
                      isDark ? 'text-gold-500' : 'text-gold-600',
                      isOpen ? 'rotate-180' : '',
                    )}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <div
                  className="overflow-hidden transition-all duration-500"
                  style={{
                    maxHeight: isOpen ? 200 : 0,
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <p
                    className={cn(
                      'px-6 pb-5 font-body text-sm leading-relaxed',
                      isDark ? 'text-sand-400' : 'text-sand-600',
                    )}
                  >
                    {faq.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Footer ───────────────────────── */

function Footer({ isDark }: { isDark: boolean }) {
  return (
    <footer className="relative overflow-hidden">
      {/* Desert sunset gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'linear-gradient(180deg, #1a1620 0%, #2d1b3d 30%, #4a2040 50%, #7a3a30 70%, #2e2210 100%)'
            : 'linear-gradient(180deg, #f5ead6 0%, #f0d080 30%, #e8a040 50%, #d07030 70%, #c04830 100%)',
        }}
      />

      {/* Sand dune silhouettes at bottom */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="w-full"
          style={{ height: 80 }}
        >
          <path
            d="M0,80 C200,40 400,90 600,60 C800,30 1000,85 1200,50 C1350,30 1400,70 1440,55 L1440,120 L0,120 Z"
            fill={isDark ? '#0d0d14' : '#2e2210'}
            opacity={0.5}
          />
          <path
            d="M0,100 C150,70 350,110 550,80 C750,50 950,105 1150,75 C1300,55 1400,95 1440,80 L1440,120 L0,120 Z"
            fill={isDark ? '#0d0d14' : '#1a1510'}
            opacity={0.7}
          />
        </svg>
      </div>

      <div className="relative z-10 px-6 pt-16 pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {/* Brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <span
                className={cn(
                  'font-display text-2xl font-bold tracking-widest',
                  isDark ? 'text-gold-400' : 'text-gold-200',
                )}
              >
                BASTET
              </span>
              <p
                className={cn(
                  'mt-3 max-w-xs font-body text-sm leading-relaxed',
                  isDark ? 'text-sand-500' : 'text-sand-300',
                )}
              >
                Premium 3D sculpts for resin printing. Stylized realism, delivered monthly to your oasis.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4
                className={cn(
                  'font-display text-sm tracking-widest uppercase',
                  isDark ? 'text-sand-300' : 'text-sand-200',
                )}
              >
                Designs
              </h4>
              <ul className="mt-4 space-y-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <li key={n}>
                    <a
                      href={`/${n}`}
                      className={cn(
                        'font-body text-sm transition-colors duration-300',
                        isDark
                          ? 'text-sand-500 hover:text-gold-400'
                          : 'text-sand-400 hover:text-gold-200',
                      )}
                    >
                      Design {n}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4
                className={cn(
                  'font-display text-sm tracking-widest uppercase',
                  isDark ? 'text-sand-300' : 'text-sand-200',
                )}
              >
                Resources
              </h4>
              <ul className="mt-4 space-y-2">
                {['Gallery', 'Pricing', 'FAQ', 'Contact'].map((label) => (
                  <li key={label}>
                    <a
                      href="#"
                      className={cn(
                        'font-body text-sm transition-colors duration-300',
                        isDark
                          ? 'text-sand-500 hover:text-gold-400'
                          : 'text-sand-400 hover:text-gold-200',
                      )}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4
                className={cn(
                  'font-display text-sm tracking-widest uppercase',
                  isDark ? 'text-sand-300' : 'text-sand-200',
                )}
              >
                Community
              </h4>
              <ul className="mt-4 space-y-2">
                {['Patreon', 'Discord', 'Instagram', 'Twitter'].map((label) => (
                  <li key={label}>
                    <a
                      href="#"
                      className={cn(
                        'font-body text-sm transition-colors duration-300',
                        isDark
                          ? 'text-sand-500 hover:text-gold-400'
                          : 'text-sand-400 hover:text-gold-200',
                      )}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div
            className={cn(
              'mt-12 border-t pt-6 text-center font-body text-xs',
              isDark
                ? 'border-sand-800/30 text-sand-600'
                : 'border-sand-600/20 text-sand-400',
            )}
          >
            &copy; {new Date().getFullYear()} Bastet Figures. All rights reserved. Crafted in the desert sands.
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ───────────────────────── Global Keyframes (injected once) ───────────────────────── */

function useGlobalStyles() {
  useEffect(() => {
    const id = 'design3-keyframes';
    if (document.getElementById(id)) return;

    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      @keyframes sandDrift {
        0% {
          transform: translate(0, 0) rotate(0deg);
          opacity: 0;
        }
        10% {
          opacity: 0.4;
        }
        90% {
          opacity: 0.3;
        }
        100% {
          transform: translate(120px, -80px) rotate(360deg);
          opacity: 0;
        }
      }

      @keyframes heatShimmer {
        0%, 100% {
          filter: blur(0px);
          transform: scaleX(1) translateY(0);
        }
        25% {
          filter: blur(0.3px);
          transform: scaleX(1.002) translateY(-1px);
        }
        50% {
          filter: blur(0px);
          transform: scaleX(0.998) translateY(0px);
        }
        75% {
          filter: blur(0.3px);
          transform: scaleX(1.001) translateY(1px);
        }
      }

      @keyframes heatHaze {
        0%, 100% {
          transform: translateY(0) scaleY(1);
        }
        50% {
          transform: translateY(-2px) scaleY(1.001);
        }
      }

      @keyframes rippleExpand {
        0% {
          transform: scale(0.8);
          opacity: 0.6;
        }
        100% {
          transform: scale(1.8);
          opacity: 0;
        }
      }

      @keyframes sunPulse {
        0%, 100% {
          transform: scale(1);
          opacity: 1;
        }
        50% {
          transform: scale(1.05);
          opacity: 0.9;
        }
      }

      @keyframes rayPulse {
        0%, 100% {
          opacity: 0.5;
        }
        50% {
          opacity: 1;
        }
      }

      @keyframes poolShimmer {
        0%, 100% {
          transform: translateX(-50%) scaleX(1);
          opacity: 0.7;
        }
        50% {
          transform: translateX(-50%) scaleX(1.05);
          opacity: 1;
        }
      }

      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes flowLine {
        from {
          clip-path: inset(0 100% 0 0);
        }
        to {
          clip-path: inset(0 0 0 0);
        }
      }

      @keyframes sandFlowDot {
        0% {
          left: 8%;
          opacity: 0;
        }
        10% {
          opacity: 0.6;
        }
        90% {
          opacity: 0.6;
        }
        100% {
          left: 92%;
          opacity: 0;
        }
      }

      .no-scrollbar::-webkit-scrollbar {
        display: none;
      }
    `;

    document.head.appendChild(style);
    return () => {
      const el = document.getElementById(id);
      if (el) el.remove();
    };
  }, []);
}

/* ───────────────────────── Main Page Component ───────────────────────── */

export default function Design3() {
  const { isDark, toggle } = useDarkMode();
  useGlobalStyles();

  return (
    <div
      className={cn(
        'min-h-screen font-body transition-colors duration-500',
        isDark ? 'bg-obsidian-950 text-sand-100' : 'bg-sand-50 text-sand-800',
      )}
    >
      <Navigation isDark={isDark} toggle={toggle} />
      <HeroSection isDark={isDark} />
      <ValueProposition isDark={isDark} />
      <GalleryCarousel isDark={isDark} />
      <PricingSection isDark={isDark} />
      <HowItWorks isDark={isDark} />
      <FAQSection isDark={isDark} />
      <Footer isDark={isDark} />
    </div>
  );
}
