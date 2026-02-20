import { useState, useEffect, useRef, type ReactNode } from 'react';
import { useDarkMode } from '../hooks/useDarkMode';
import { Link } from 'react-router-dom';

/* ──────────────────────────────────────────────
   KEYFRAME STYLES (injected once via <style>)
   ────────────────────────────────────────────── */
const keyframes = `
@keyframes lightRay {
  0%, 100% { opacity: 0.08; transform: translateX(0) scaleY(1); }
  50% { opacity: 0.22; transform: translateX(10px) scaleY(1.08); }
}
@keyframes lightRay2 {
  0%, 100% { opacity: 0.06; transform: translateX(0) scaleY(1) rotate(-2deg); }
  50% { opacity: 0.18; transform: translateX(-8px) scaleY(1.05) rotate(2deg); }
}
@keyframes shimmer {
  0% { background-position: -200% center; }
  100% { background-position: 200% center; }
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}
@keyframes floatSlow {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-8px) rotate(2deg); }
}
@keyframes particle {
  0% { opacity: 0; transform: translateY(0) scale(0); }
  20% { opacity: 1; transform: translateY(-20px) scale(1); }
  100% { opacity: 0; transform: translateY(-120px) scale(0.3); }
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 20px rgba(234,179,8,0.3), 0 0 60px rgba(234,179,8,0.1); }
  50% { box-shadow: 0 0 30px rgba(234,179,8,0.5), 0 0 80px rgba(234,179,8,0.2); }
}
@keyframes scroll-reveal {
  from { opacity: 0; transform: rotateX(10deg) translateY(20px); }
  to { opacity: 1; transform: rotateX(0) translateY(0); }
}
@keyframes hieroglyph {
  0%, 100% { opacity: 0.03; }
  50% { opacity: 0.08; }
}
@keyframes torch-flicker {
  0%, 100% { opacity: 0.7; transform: scaleY(1); }
  25% { opacity: 0.9; transform: scaleY(1.04); }
  50% { opacity: 0.75; transform: scaleY(0.97); }
  75% { opacity: 0.95; transform: scaleY(1.02); }
}
@keyframes glow-border {
  0%, 100% { border-color: rgba(234,179,8,0.3); }
  50% { border-color: rgba(234,179,8,0.7); }
}
`;

/* ──────────────────────────────────────────────
   HOOKS
   ────────────────────────────────────────────── */

function useScrollY() {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return scrollY;
}

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ──────────────────────────────────────────────
   SUB-COMPONENTS
   ────────────────────────────────────────────── */

/* --- Golden Particles --- */
function GoldenParticles({ count = 30 }: { count?: number }) {
  const particles = useRef(
    Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 6,
      duration: 3 + Math.random() * 4,
      size: 2 + Math.random() * 4,
    }))
  ).current;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.left}%`,
            bottom: '10%',
            width: p.size,
            height: p.size,
            background: 'radial-gradient(circle, rgba(234,179,8,0.8) 0%, rgba(234,179,8,0) 70%)',
            animation: `particle ${p.duration}s ease-out ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

/* --- Light Rays --- */
function LightRays() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="absolute top-0"
          style={{
            left: `${15 + i * 17}%`,
            width: '3%',
            height: '100%',
            background: `linear-gradient(180deg, rgba(234,179,8,0.25) 0%, rgba(234,179,8,0.05) 40%, transparent 75%)`,
            animation: `${i % 2 === 0 ? 'lightRay' : 'lightRay2'} ${4 + i * 0.7}s ease-in-out infinite`,
            filter: 'blur(8px)',
            transformOrigin: 'top center',
          }}
        />
      ))}
    </div>
  );
}

/* --- Column --- */
function Column({ side }: { side: 'left' | 'right' }) {
  const isLeft = side === 'left';
  return (
    <div
      className={`absolute top-0 bottom-0 ${isLeft ? 'left-0' : 'right-0'} w-16 sm:w-24 md:w-32 lg:w-40 pointer-events-none hidden md:block`}
      aria-hidden="true"
    >
      {/* Main column shaft */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(${isLeft ? '90deg' : '270deg'},
            rgba(161,98,7,0.5) 0%,
            rgba(202,138,4,0.3) 30%,
            rgba(234,179,8,0.15) 60%,
            transparent 100%)`,
        }}
      />
      {/* Column fluting lines */}
      {[...Array(4)].map((_, i) => (
        <div
          key={i}
          className="absolute top-0 bottom-0"
          style={{
            [isLeft ? 'left' : 'right']: `${20 + i * 18}%`,
            width: 1,
            background: `linear-gradient(180deg, rgba(234,179,8,0.3) 0%, rgba(234,179,8,0.1) 50%, rgba(234,179,8,0.3) 100%)`,
          }}
        />
      ))}
      {/* Capital (top decoration) */}
      <div
        className="absolute top-0 w-full h-12"
        style={{
          background: `linear-gradient(180deg, rgba(234,179,8,0.4) 0%, transparent 100%)`,
          borderBottom: '2px solid rgba(234,179,8,0.2)',
        }}
      />
      {/* Base (bottom decoration) */}
      <div
        className="absolute bottom-0 w-full h-8"
        style={{
          background: `linear-gradient(0deg, rgba(234,179,8,0.3) 0%, transparent 100%)`,
          borderTop: '2px solid rgba(234,179,8,0.15)',
        }}
      />
    </div>
  );
}

/* --- Section Wrapper with fade-in --- */
function Section({
  children,
  className = '',
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const { ref, inView } = useInView(0.1);
  return (
    <section
      ref={ref}
      id={id}
      className={`${className}`}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(40px)',
        transition: 'opacity 0.8s ease-out, transform 0.8s ease-out',
      }}
    >
      {children}
    </section>
  );
}

/* --- Section Divider --- */
function Divider({ isDark }: { isDark: boolean }) {
  return (
    <div className="flex items-center justify-center py-8 px-4">
      <div className="flex items-center gap-4 max-w-xl w-full">
        <div
          className="flex-1 h-px"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${isDark ? 'rgba(234,179,8,0.4)' : 'rgba(161,98,7,0.3)'} 100%)`,
          }}
        />
        <div className="text-gold-500 text-lg font-display tracking-widest select-none">
          &#9670;
        </div>
        <div
          className="flex-1 h-px"
          style={{
            background: `linear-gradient(270deg, transparent 0%, ${isDark ? 'rgba(234,179,8,0.4)' : 'rgba(161,98,7,0.3)'} 100%)`,
          }}
        />
      </div>
    </div>
  );
}

/* --- Sculpt Card --- */
function SculptCard({
  title,
  subtitle,
  gradient,
  isDark,
  delay,
}: {
  title: string;
  subtitle: string;
  gradient: string;
  isDark: boolean;
  delay: number;
}) {
  const { ref, inView } = useInView(0.15);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative group cursor-pointer"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(30px)',
        transition: `opacity 0.6s ease-out ${delay}s, transform 0.6s ease-out ${delay}s`,
      }}
    >
      <div
        className="relative rounded-lg overflow-hidden border-2 transition-all duration-500"
        style={{
          borderColor: hovered
            ? 'rgba(234,179,8,0.8)'
            : isDark
              ? 'rgba(234,179,8,0.15)'
              : 'rgba(161,98,7,0.2)',
          boxShadow: hovered
            ? '0 0 30px rgba(234,179,8,0.3), 0 0 60px rgba(234,179,8,0.1), inset 0 0 30px rgba(234,179,8,0.05)'
            : '0 4px 20px rgba(0,0,0,0.2)',
        }}
      >
        {/* Placeholder image area */}
        <div
          className="aspect-[3/4] w-full"
          style={{
            background: gradient,
          }}
        >
          {/* Overlay shimmer on hover */}
          <div
            className="absolute inset-0 transition-opacity duration-500"
            style={{
              opacity: hovered ? 1 : 0,
              background:
                'linear-gradient(105deg, transparent 40%, rgba(234,179,8,0.15) 45%, rgba(234,179,8,0.25) 50%, rgba(234,179,8,0.15) 55%, transparent 60%)',
              backgroundSize: '200% 100%',
              animation: hovered ? 'shimmer 2s ease-in-out infinite' : 'none',
            }}
          />
          {/* "Coming soon" overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="px-4 py-2 rounded-full text-sm font-body tracking-wider uppercase"
              style={{
                background: 'rgba(0,0,0,0.5)',
                backdropFilter: 'blur(8px)',
                color: 'rgba(234,179,8,0.8)',
                border: '1px solid rgba(234,179,8,0.2)',
              }}
            >
              Preview
            </div>
          </div>
        </div>
        {/* Card info */}
        <div
          className="p-4"
          style={{
            background: isDark
              ? 'linear-gradient(180deg, rgba(26,26,36,0.95) 0%, rgba(13,13,20,0.98) 100%)'
              : 'linear-gradient(180deg, rgba(253,248,240,0.95) 0%, rgba(245,234,214,0.98) 100%)',
          }}
        >
          <h3
            className="font-display text-lg tracking-wide"
            style={{ color: isDark ? '#fef9c3' : '#713f12' }}
          >
            {title}
          </h3>
          <p
            className="font-body text-sm mt-1"
            style={{ color: isDark ? 'rgba(200,200,205,0.7)' : 'rgba(78,58,26,0.7)' }}
          >
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}

/* --- Pricing Tier --- */
function PricingTier({
  name,
  price,
  features,
  highlighted,
  isDark,
  delay,
  icon,
}: {
  name: string;
  price: string;
  features: string[];
  highlighted?: boolean;
  isDark: boolean;
  delay: number;
  icon: string;
}) {
  const { ref, inView } = useInView(0.15);
  const [hovered, setHovered] = useState(false);

  const bg = isDark
    ? highlighted
      ? 'linear-gradient(180deg, rgba(42,36,20,0.95) 0%, rgba(26,26,36,0.98) 100%)'
      : 'linear-gradient(180deg, rgba(26,26,36,0.9) 0%, rgba(13,13,20,0.95) 100%)'
    : highlighted
      ? 'linear-gradient(180deg, rgba(254,249,195,0.6) 0%, rgba(253,248,240,0.95) 100%)'
      : 'linear-gradient(180deg, rgba(253,248,240,0.9) 0%, rgba(245,234,214,0.95) 100%)';

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative flex flex-col rounded-xl overflow-hidden transition-all duration-500 ${
        highlighted ? 'md:-mt-4 md:mb-4 z-10' : ''
      }`}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView
          ? hovered
            ? 'translateY(-8px) scale(1.02)'
            : 'translateY(0)'
          : 'translateY(40px)',
        transition: `all 0.6s ease-out${inView ? '' : ` ${delay}s`}`,
        border: highlighted
          ? '2px solid rgba(234,179,8,0.5)'
          : `1px solid ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.15)'}`,
        boxShadow: highlighted
          ? hovered
            ? '0 0 40px rgba(234,179,8,0.3), 0 20px 60px rgba(0,0,0,0.3)'
            : '0 0 25px rgba(234,179,8,0.15), 0 10px 40px rgba(0,0,0,0.2)'
          : hovered
            ? '0 10px 40px rgba(0,0,0,0.25)'
            : '0 4px 20px rgba(0,0,0,0.15)',
        animation: highlighted ? 'glow-border 3s ease-in-out infinite' : 'none',
      }}
    >
      {/* Highlighted badge */}
      {highlighted && (
        <div
          className="text-center py-2 text-xs font-body font-semibold uppercase tracking-[0.25em]"
          style={{
            background: 'linear-gradient(90deg, #a16207 0%, #eab308 50%, #a16207 100%)',
            color: '#0d0d14',
          }}
        >
          Most Popular
        </div>
      )}

      <div className="flex-1 flex flex-col p-6 md:p-8" style={{ background: bg }}>
        {/* Decorative top pattern */}
        <div
          className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at top, ${
              highlighted ? 'rgba(234,179,8,0.08)' : 'rgba(234,179,8,0.03)'
            } 0%, transparent 70%)`,
          }}
        />

        {/* Icon */}
        <div className="text-4xl text-center mb-3 select-none">{icon}</div>

        {/* Tier name */}
        <h3
          className="font-display text-xl md:text-2xl text-center tracking-[0.15em] uppercase"
          style={{
            color: isDark ? '#fef9c3' : '#713f12',
            textShadow: highlighted
              ? '0 0 20px rgba(234,179,8,0.3)'
              : 'none',
          }}
        >
          {name}
        </h3>

        {/* Price */}
        <div className="text-center mt-4 mb-6">
          <span
            className="font-display text-4xl md:text-5xl font-bold"
            style={{
              background: 'linear-gradient(180deg, #facc15 0%, #a16207 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {price}
          </span>
          <span
            className="text-sm font-body ml-1"
            style={{ color: isDark ? 'rgba(200,200,205,0.5)' : 'rgba(78,58,26,0.5)' }}
          >
            /month
          </span>
        </div>

        {/* Divider line */}
        <div
          className="h-px mb-6 mx-4"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${
              isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.2)'
            } 50%, transparent 100%)`,
          }}
        />

        {/* Features */}
        <ul className="flex-1 space-y-3 mb-8">
          {features.map((f, i) => (
            <li key={i} className="flex items-start gap-3">
              <span
                className="mt-0.5 text-sm flex-shrink-0"
                style={{ color: '#eab308' }}
              >
                &#10003;
              </span>
              <span
                className="font-body text-sm"
                style={{
                  color: isDark ? 'rgba(200,200,205,0.8)' : 'rgba(78,58,26,0.8)',
                }}
              >
                {f}
              </span>
            </li>
          ))}
        </ul>

        {/* CTA Button */}
        <button
          className="w-full py-3 rounded-lg font-display text-sm tracking-[0.2em] uppercase transition-all duration-300 cursor-pointer"
          style={{
            background: highlighted
              ? 'linear-gradient(135deg, #a16207 0%, #eab308 50%, #a16207 100%)'
              : isDark
                ? 'rgba(234,179,8,0.1)'
                : 'rgba(161,98,7,0.1)',
            color: highlighted ? '#0d0d14' : isDark ? '#fef9c3' : '#713f12',
            border: highlighted
              ? 'none'
              : `1px solid ${isDark ? 'rgba(234,179,8,0.3)' : 'rgba(161,98,7,0.3)'}`,
            boxShadow: highlighted
              ? '0 4px 20px rgba(234,179,8,0.3)'
              : 'none',
          }}
        >
          Join Now
        </button>
      </div>
    </div>
  );
}

/* --- Testimonial Card --- */
function TestimonialCard({
  quote,
  author,
  role,
  isDark,
  delay,
}: {
  quote: string;
  author: string;
  role: string;
  isDark: boolean;
  delay: number;
}) {
  const { ref, inView } = useInView(0.15);

  return (
    <div
      ref={ref}
      className="relative"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'rotateX(0) translateY(0)' : 'rotateX(10deg) translateY(30px)',
        transition: `all 0.7s ease-out ${delay}s`,
        perspective: '1000px',
      }}
    >
      <div
        className="relative rounded-lg p-6 md:p-8"
        style={{
          background: isDark
            ? 'linear-gradient(145deg, rgba(46,34,16,0.6) 0%, rgba(26,26,36,0.8) 100%)'
            : 'linear-gradient(145deg, rgba(253,248,240,0.95) 0%, rgba(245,234,214,0.8) 100%)',
          border: `1px solid ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.15)'}`,
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
        }}
      >
        {/* Papyrus texture overlay */}
        <div
          className="absolute inset-0 rounded-lg pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E")`,
            opacity: 0.5,
          }}
        />

        {/* Quote mark */}
        <div
          className="font-accent text-5xl leading-none mb-2 select-none"
          style={{
            background: 'linear-gradient(180deg, rgba(234,179,8,0.6) 0%, rgba(234,179,8,0.2) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          &ldquo;
        </div>

        {/* Quote text */}
        <p
          className="font-accent text-base md:text-lg italic leading-relaxed mb-6"
          style={{ color: isDark ? 'rgba(232,213,176,0.85)' : 'rgba(78,58,26,0.85)' }}
        >
          {quote}
        </p>

        {/* Author */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-display"
            style={{
              background: 'linear-gradient(135deg, #a16207, #eab308)',
              color: '#0d0d14',
            }}
          >
            {author[0]}
          </div>
          <div>
            <div
              className="font-display text-sm tracking-wider"
              style={{ color: isDark ? '#fef9c3' : '#713f12' }}
            >
              {author}
            </div>
            <div
              className="font-body text-xs"
              style={{ color: isDark ? 'rgba(200,200,205,0.5)' : 'rgba(78,58,26,0.5)' }}
            >
              {role}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --- Monthly Collection Card --- */
function CollectionCard({
  title,
  count,
  gradient,
  isDark,
  delay,
}: {
  title: string;
  count: string;
  gradient: string;
  isDark: boolean;
  delay: number;
}) {
  const { ref, inView } = useInView(0.15);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative cursor-pointer"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView
          ? hovered
            ? 'scale(1.03)'
            : 'scale(1)'
          : 'translateY(30px) scale(0.95)',
        transition: `all 0.6s ease-out ${inView ? '0s' : `${delay}s`}`,
      }}
    >
      <div
        className="relative rounded-xl overflow-hidden aspect-square"
        style={{
          border: `1px solid ${isDark ? 'rgba(234,179,8,0.2)' : 'rgba(161,98,7,0.15)'}`,
          boxShadow: hovered
            ? '0 0 30px rgba(234,179,8,0.2), 0 10px 40px rgba(0,0,0,0.3)'
            : '0 4px 20px rgba(0,0,0,0.15)',
        }}
      >
        <div className="absolute inset-0" style={{ background: gradient }} />
        {/* Reveal overlay */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 transition-all duration-500"
          style={{
            background: hovered ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(2px)',
          }}
        >
          <div
            className="font-display text-lg md:text-xl tracking-wider uppercase mb-2"
            style={{
              color: '#fef9c3',
              textShadow: '0 2px 10px rgba(0,0,0,0.5)',
            }}
          >
            {title}
          </div>
          <div
            className="font-body text-sm px-3 py-1 rounded-full"
            style={{
              background: 'rgba(234,179,8,0.15)',
              color: '#facc15',
              border: '1px solid rgba(234,179,8,0.3)',
            }}
          >
            {count}
          </div>
        </div>
        {/* Corner decorations */}
        {hovered && (
          <>
            <div
              className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 transition-opacity duration-300"
              style={{ borderColor: 'rgba(234,179,8,0.6)' }}
            />
            <div
              className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 transition-opacity duration-300"
              style={{ borderColor: 'rgba(234,179,8,0.6)' }}
            />
            <div
              className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 transition-opacity duration-300"
              style={{ borderColor: 'rgba(234,179,8,0.6)' }}
            />
            <div
              className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 transition-opacity duration-300"
              style={{ borderColor: 'rgba(234,179,8,0.6)' }}
            />
          </>
        )}
      </div>
    </div>
  );
}

/* --- Nav Bar --- */
function NavBar({ isDark, toggle }: { isDark: boolean; toggle: () => void }) {
  const scrollY = useScrollY();
  const scrolled = scrollY > 50;

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: scrolled
          ? isDark
            ? 'rgba(13,13,20,0.92)'
            : 'rgba(253,248,240,0.92)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled
          ? `1px solid ${isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.1)'}`
          : '1px solid transparent',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/1"
          className="font-display text-lg tracking-[0.3em] uppercase no-underline"
          style={{
            background: 'linear-gradient(135deg, #facc15 0%, #a16207 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Bastet
        </Link>

        {/* Design nav links */}
        <div className="hidden sm:flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <Link
              key={n}
              to={`/${n}`}
              className="font-body text-xs tracking-wider px-3 py-1.5 rounded-md transition-colors duration-200 no-underline"
              style={{
                color:
                  n === 1
                    ? isDark
                      ? '#facc15'
                      : '#a16207'
                    : isDark
                      ? 'rgba(200,200,205,0.6)'
                      : 'rgba(78,58,26,0.6)',
                background:
                  n === 1
                    ? isDark
                      ? 'rgba(234,179,8,0.1)'
                      : 'rgba(161,98,7,0.08)'
                    : 'transparent',
              }}
            >
              Design {n}
            </Link>
          ))}
        </div>

        {/* Dark mode toggle */}
        <button
          onClick={toggle}
          className="relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer"
          style={{
            background: isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.08)',
            border: `1px solid ${isDark ? 'rgba(234,179,8,0.2)' : 'rgba(161,98,7,0.15)'}`,
          }}
          aria-label="Toggle dark mode"
        >
          {isDark ? (
            /* Sun icon */
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#facc15"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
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
            /* Moon icon */
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#a16207"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
      </div>
    </nav>
  );
}

/* --- SVG Social Icons --- */
function InstagramIcon({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function PatreonIcon({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={color}>
      <path d="M14.82 2.41c3.96 0 7.18 3.24 7.18 7.21 0 3.96-3.22 7.18-7.18 7.18-3.97 0-7.21-3.22-7.21-7.18 0-3.97 3.24-7.21 7.21-7.21M2 21.6h3.5V2.41H2V21.6z" />
    </svg>
  );
}

function TwitterIcon({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4l11.733 16h4.267l-11.733 -16h-4.267z" />
      <path d="M4 20l6.768 -6.768" />
      <path d="M13.232 10.768l6.768 -6.768" />
    </svg>
  );
}

function YoutubeIcon({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19.13C5.12 19.56 12 19.56 12 19.56s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.43z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
    </svg>
  );
}

/* ──────────────────────────────────────────────
   DATA
   ────────────────────────────────────────────── */

const sculpts = [
  { title: 'Anubis Guardian', subtitle: '75mm scale bust', gradient: 'linear-gradient(135deg, #1a1a24 0%, #3a3a4a 40%, #a16207 100%)' },
  { title: 'Sekhmet Wrath', subtitle: 'Full figure 32mm', gradient: 'linear-gradient(135deg, #2e2210 0%, #854d0e 50%, #facc15 100%)' },
  { title: 'Isis Wings', subtitle: '75mm diorama piece', gradient: 'linear-gradient(135deg, #0d0d14 0%, #47475a 50%, #eab308 100%)' },
  { title: 'Horus Ascendant', subtitle: '54mm display model', gradient: 'linear-gradient(135deg, #2d2d3a 0%, #6e5124 40%, #fde047 100%)' },
  { title: 'Bastet Divine', subtitle: '75mm collector piece', gradient: 'linear-gradient(135deg, #1a1a24 0%, #4e3a1a 50%, #ca8a04 100%)' },
  { title: 'Ra Solar', subtitle: 'Bust with base', gradient: 'linear-gradient(135deg, #0d0d14 0%, #713f12 40%, #fef08a 100%)' },
];

const testimonials = [
  {
    quote: 'The detail on these sculpts is absolutely breathtaking. Every month I am blown away by the quality and creativity. These are museum-worthy pieces.',
    author: 'Marcus Aurelius',
    role: 'Resin Printer & Collector',
  },
  {
    quote: 'Pre-supported files that actually work perfectly every time? Sign me up. Bastet Figures has completely changed my printing workflow.',
    author: 'Nefertari K.',
    role: 'Tabletop Enthusiast',
  },
  {
    quote: 'I have subscribed to a dozen Patreons. Bastet is the only one where I feel I get 10x the value. The variety each month is incredible.',
    author: 'David Chen',
    role: 'Professional Miniature Painter',
  },
];

const collections = [
  { title: 'Pharaoh\'s Court', count: '6 Models', gradient: 'linear-gradient(135deg, #1a1a24 0%, #854d0e 60%, #eab308 100%)' },
  { title: 'Temple Guards', count: '4 Models', gradient: 'linear-gradient(135deg, #2d2d3a 0%, #a16207 60%, #facc15 100%)' },
  { title: 'Sacred Beasts', count: '5 Models', gradient: 'linear-gradient(135deg, #0d0d14 0%, #6e5124 60%, #fde047 100%)' },
  { title: 'Ritual Objects', count: '3 Models', gradient: 'linear-gradient(135deg, #2e2210 0%, #ca8a04 50%, #fef08a 100%)' },
];

/* ──────────────────────────────────────────────
   MAIN COMPONENT
   ────────────────────────────────────────────── */

export default function Design1() {
  const { isDark, toggle } = useDarkMode();
  const scrollY = useScrollY();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Background that transitions from deep obsidian to warm sand
  const pageBg = isDark
    ? `linear-gradient(180deg,
        #0d0d14 0%,
        #1a1a24 15%,
        #1a1a24 40%,
        #2e2210 70%,
        #1a1a24 100%)`
    : `linear-gradient(180deg,
        #fdf8f0 0%,
        #f5ead6 15%,
        #f5ead6 40%,
        #e8d5b0 70%,
        #fdf8f0 100%)`;

  const headingColor = isDark ? '#fef9c3' : '#713f12';
  const subColor = isDark ? 'rgba(200,200,205,0.7)' : 'rgba(78,58,26,0.7)';
  const iconColor = isDark ? '#facc15' : '#a16207';

  return (
    <>
      {/* Inject keyframes */}
      <style>{keyframes}</style>

      <div
        className="relative min-h-screen font-body"
        style={{ background: pageBg }}
      >
        {/* Navigation */}
        <NavBar isDark={isDark} toggle={toggle} />

        {/* ═══════════════ HERO SECTION ═══════════════ */}
        <header className="relative min-h-screen flex items-center justify-center overflow-hidden">
          {/* Deep background gradient */}
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? 'radial-gradient(ellipse at 50% 30%, rgba(161,98,7,0.15) 0%, transparent 60%)'
                : 'radial-gradient(ellipse at 50% 30%, rgba(234,179,8,0.15) 0%, transparent 60%)',
            }}
          />

          {/* Parallax background layer */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              transform: `translateY(${scrollY * 0.3}px)`,
              background: isDark
                ? 'radial-gradient(ellipse at 50% 0%, rgba(234,179,8,0.08) 0%, transparent 50%)'
                : 'radial-gradient(ellipse at 50% 0%, rgba(234,179,8,0.12) 0%, transparent 50%)',
            }}
          />

          {/* Light rays */}
          <LightRays />

          {/* Columns */}
          <Column side="left" />
          <Column side="right" />

          {/* Golden particles */}
          <GoldenParticles count={35} />

          {/* Hieroglyphic accent (very subtle background text) */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="text-[20rem] md:text-[30rem] font-display leading-none"
              style={{
                color: isDark ? 'rgba(234,179,8,0.02)' : 'rgba(161,98,7,0.03)',
                transform: `translateY(${scrollY * 0.15}px)`,
                animation: 'hieroglyph 8s ease-in-out infinite',
              }}
            >
              &#9049;
            </div>
          </div>

          {/* Hero Content */}
          <div
            className="relative z-10 text-center px-4 max-w-4xl mx-auto"
            style={{
              transform: `translateY(${scrollY * 0.15}px)`,
              opacity: Math.max(0, 1 - scrollY / 600),
            }}
          >
            {/* Pre-title */}
            <div
              className="font-body text-xs sm:text-sm tracking-[0.5em] uppercase mb-6"
              style={{
                color: isDark ? 'rgba(234,179,8,0.6)' : 'rgba(161,98,7,0.6)',
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: 'all 0.8s ease-out 0.2s',
              }}
            >
              Premium 3D Sculpts for Resin Printing
            </div>

            {/* Main title */}
            <h1
              className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-[0.15em] uppercase leading-none"
              style={{
                background: isDark
                  ? 'linear-gradient(180deg, #fef9c3 0%, #facc15 30%, #a16207 80%, #713f12 100%)'
                  : 'linear-gradient(180deg, #713f12 0%, #a16207 30%, #ca8a04 60%, #eab308 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: 'none',
                filter: `drop-shadow(0 0 40px ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.1)'})`,
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.95)',
                transition: 'all 1s ease-out 0.4s',
              }}
            >
              Bastet
              <br />
              Figures
            </h1>

            {/* Subtitle */}
            <p
              className="font-accent text-lg sm:text-xl md:text-2xl italic mt-6 max-w-2xl mx-auto"
              style={{
                color: isDark ? 'rgba(232,213,176,0.7)' : 'rgba(110,81,36,0.7)',
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: 'all 0.8s ease-out 0.7s',
              }}
            >
              Mythological sculpts of unparalleled detail, delivered to your slicer every month
            </p>

            {/* Decorative line */}
            <div
              className="mx-auto mt-8 mb-8 h-px w-40 sm:w-60"
              style={{
                background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(234,179,8,0.5)' : 'rgba(161,98,7,0.4)'}, transparent)`,
                opacity: mounted ? 1 : 0,
                transition: 'opacity 0.8s ease-out 0.9s',
              }}
            />

            {/* CTA Button */}
            <div
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: 'all 0.8s ease-out 1s',
              }}
            >
              <a
                href="#pricing"
                className="inline-block relative font-display text-sm sm:text-base tracking-[0.3em] uppercase px-10 py-4 rounded-lg no-underline transition-all duration-300"
                style={{
                  background: 'linear-gradient(135deg, #a16207 0%, #eab308 50%, #a16207 100%)',
                  color: '#0d0d14',
                  boxShadow: '0 0 30px rgba(234,179,8,0.3), 0 0 60px rgba(234,179,8,0.1)',
                  animation: 'pulse-glow 3s ease-in-out infinite',
                }}
              >
                Enter the Temple
              </a>
            </div>

            {/* Scroll indicator */}
            <div
              className="mt-16"
              style={{
                opacity: mounted ? (scrollY > 100 ? 0 : 0.6) : 0,
                transition: 'opacity 0.5s ease-out',
                animation: 'float 3s ease-in-out infinite',
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke={isDark ? '#facc15' : '#a16207'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mx-auto"
              >
                <path d="M7 13l5 5 5-5" />
                <path d="M7 7l5 5 5-5" />
              </svg>
            </div>
          </div>
        </header>

        {/* ═══════════════ FEATURED SCULPTS ═══════════════ */}
        <Divider isDark={isDark} />
        <Section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" id="gallery">
          <div className="text-center mb-16">
            <h2
              className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] uppercase"
              style={{ color: headingColor }}
            >
              Featured Sculpts
            </h2>
            <p className="font-body text-sm sm:text-base mt-4 max-w-xl mx-auto" style={{ color: subColor }}>
              Each month brings a new pantheon of meticulously crafted sculpts, designed for the discerning collector and printer.
            </p>
            <div
              className="mx-auto mt-6 h-px w-24"
              style={{
                background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(234,179,8,0.4)' : 'rgba(161,98,7,0.3)'}, transparent)`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {sculpts.map((s, i) => (
              <SculptCard
                key={s.title}
                title={s.title}
                subtitle={s.subtitle}
                gradient={s.gradient}
                isDark={isDark}
                delay={i * 0.1}
              />
            ))}
          </div>
        </Section>

        {/* ═══════════════ PRICING TIERS ═══════════════ */}
        <Divider isDark={isDark} />
        <Section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto" id="pricing">
          <div className="text-center mb-16">
            <h2
              className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] uppercase"
              style={{ color: headingColor }}
            >
              Choose Your Path
            </h2>
            <p className="font-body text-sm sm:text-base mt-4 max-w-xl mx-auto" style={{ color: subColor }}>
              Three sacred tiers to match every devotion. All tiers include commercial-friendly licensing.
            </p>
            <div
              className="mx-auto mt-6 h-px w-24"
              style={{
                background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(234,179,8,0.4)' : 'rgba(161,98,7,0.3)'}, transparent)`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-4 lg:gap-6 items-start">
            <PricingTier
              name="Acolyte"
              price="$10"
              icon="&#9764;"
              features={[
                '3 STL files each month',
                'High-detail sculpts',
                'Multiple scale options',
                'Access to monthly polls',
                'Discord community access',
              ]}
              isDark={isDark}
              delay={0}
            />
            <PricingTier
              name="Priest"
              price="$20"
              icon="&#9765;"
              highlighted
              features={[
                '8 STL files each month',
                'Pre-supported files included',
                'Multiple scale options',
                'Early access to previews',
                'Access to monthly polls',
                'Priority Discord support',
                'Back-catalog access (3 months)',
              ]}
              isDark={isDark}
              delay={0.1}
            />
            <PricingTier
              name="Pharaoh"
              price="$35"
              icon="&#9768;"
              features={[
                'ALL STL files each month',
                'Pre-supported files included',
                'Exclusive Pharaoh-only sculpts',
                'Full back-catalog access',
                'Behind-the-scenes content',
                'Vote on future sculpts',
                'Name in credits',
                'Early access to everything',
              ]}
              isDark={isDark}
              delay={0.2}
            />
          </div>
        </Section>

        {/* ═══════════════ MONTHLY COLLECTION ═══════════════ */}
        <Divider isDark={isDark} />
        <Section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto" id="collection">
          <div className="text-center mb-16">
            <div
              className="inline-block px-4 py-1.5 rounded-full text-xs font-body tracking-[0.3em] uppercase mb-4"
              style={{
                background: isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.08)',
                color: isDark ? '#facc15' : '#a16207',
                border: `1px solid ${isDark ? 'rgba(234,179,8,0.2)' : 'rgba(161,98,7,0.15)'}`,
              }}
            >
              February 2026
            </div>
            <h2
              className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] uppercase"
              style={{ color: headingColor }}
            >
              This Month's Collection
            </h2>
            <p className="font-body text-sm sm:text-base mt-4 max-w-xl mx-auto" style={{ color: subColor }}>
              A glimpse into the divine offerings awaiting you. Subscribe to unlock the full revelation.
            </p>
            <div
              className="mx-auto mt-6 h-px w-24"
              style={{
                background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(234,179,8,0.4)' : 'rgba(161,98,7,0.3)'}, transparent)`,
              }}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {collections.map((c, i) => (
              <CollectionCard
                key={c.title}
                title={c.title}
                count={c.count}
                gradient={c.gradient}
                isDark={isDark}
                delay={i * 0.12}
              />
            ))}
          </div>

          {/* Total count banner */}
          <div
            className="mt-10 text-center p-6 rounded-xl"
            style={{
              background: isDark
                ? 'linear-gradient(135deg, rgba(42,36,20,0.5) 0%, rgba(26,26,36,0.8) 100%)'
                : 'linear-gradient(135deg, rgba(254,249,195,0.4) 0%, rgba(253,248,240,0.8) 100%)',
              border: `1px solid ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.1)'}`,
            }}
          >
            <div className="font-display text-lg tracking-wider uppercase" style={{ color: headingColor }}>
              18 Models Total
            </div>
            <div className="font-body text-sm mt-1" style={{ color: subColor }}>
              Including 3 Pharaoh-exclusive sculpts and full pre-supports
            </div>
          </div>
        </Section>

        {/* ═══════════════ TESTIMONIALS ═══════════════ */}
        <Divider isDark={isDark} />
        <Section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto" id="testimonials">
          <div className="text-center mb-16">
            <h2
              className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] uppercase"
              style={{ color: headingColor }}
            >
              Words of the Faithful
            </h2>
            <p className="font-body text-sm sm:text-base mt-4 max-w-xl mx-auto" style={{ color: subColor }}>
              Join thousands of printers and painters who have made Bastet Figures their monthly ritual.
            </p>
            <div
              className="mx-auto mt-6 h-px w-24"
              style={{
                background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(234,179,8,0.4)' : 'rgba(161,98,7,0.3)'}, transparent)`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {testimonials.map((t, i) => (
              <TestimonialCard
                key={t.author}
                quote={t.quote}
                author={t.author}
                role={t.role}
                isDark={isDark}
                delay={i * 0.15}
              />
            ))}
          </div>
        </Section>

        {/* ═══════════════ FINAL CTA ═══════════════ */}
        <Divider isDark={isDark} />
        <Section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8">
          <div
            className="max-w-3xl mx-auto text-center relative rounded-2xl overflow-hidden p-10 md:p-16"
            style={{
              background: isDark
                ? 'linear-gradient(135deg, rgba(42,36,20,0.6) 0%, rgba(13,13,20,0.9) 100%)'
                : 'linear-gradient(135deg, rgba(254,249,195,0.5) 0%, rgba(253,248,240,0.9) 100%)',
              border: `1px solid ${isDark ? 'rgba(234,179,8,0.2)' : 'rgba(161,98,7,0.15)'}`,
              boxShadow: `0 0 60px ${isDark ? 'rgba(234,179,8,0.08)' : 'rgba(161,98,7,0.05)'}`,
            }}
          >
            {/* Background glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(234,179,8,0.06) 0%, transparent 70%)',
              }}
            />

            <h2
              className="font-display text-2xl sm:text-3xl md:text-4xl tracking-[0.15em] uppercase relative z-10"
              style={{ color: headingColor }}
            >
              Begin Your Ascension
            </h2>
            <p
              className="font-body text-sm sm:text-base mt-4 mb-8 max-w-lg mx-auto relative z-10"
              style={{ color: subColor }}
            >
              New collections drop on the 1st of every month. Subscribe today and receive instant access to this month's divine offerings.
            </p>
            <a
              href="#pricing"
              className="relative z-10 inline-block font-display text-sm tracking-[0.3em] uppercase px-10 py-4 rounded-lg no-underline transition-all duration-300"
              style={{
                background: 'linear-gradient(135deg, #a16207 0%, #eab308 50%, #a16207 100%)',
                color: '#0d0d14',
                boxShadow: '0 0 30px rgba(234,179,8,0.3)',
                animation: 'pulse-glow 3s ease-in-out infinite',
              }}
            >
              Join on Patreon
            </a>
          </div>
        </Section>

        {/* ═══════════════ FOOTER ═══════════════ */}
        <footer
          className="relative mt-16 border-t"
          style={{
            borderColor: isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.08)',
            background: isDark
              ? 'linear-gradient(180deg, rgba(13,13,20,0.5) 0%, rgba(13,13,20,0.95) 100%)'
              : 'linear-gradient(180deg, rgba(253,248,240,0.5) 0%, rgba(245,234,214,0.95) 100%)',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
              {/* Brand column */}
              <div className="md:col-span-1">
                <div
                  className="font-display text-xl tracking-[0.2em] uppercase mb-4"
                  style={{
                    background: 'linear-gradient(135deg, #facc15, #a16207)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Bastet
                </div>
                <p className="font-body text-sm leading-relaxed" style={{ color: subColor }}>
                  Premium mythological 3D sculpts for the discerning collector and resin printer.
                </p>
              </div>

              {/* Links columns */}
              <div>
                <h4
                  className="font-display text-sm tracking-[0.2em] uppercase mb-4"
                  style={{ color: headingColor }}
                >
                  Navigate
                </h4>
                <ul className="space-y-2">
                  {['Gallery', 'Pricing', 'Collection', 'Testimonials'].map((link) => (
                    <li key={link}>
                      <a
                        href={`#${link.toLowerCase()}`}
                        className="font-body text-sm transition-colors duration-200 no-underline"
                        style={{ color: subColor }}
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4
                  className="font-display text-sm tracking-[0.2em] uppercase mb-4"
                  style={{ color: headingColor }}
                >
                  Designs
                </h4>
                <ul className="space-y-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <li key={n}>
                      <Link
                        to={`/${n}`}
                        className="font-body text-sm transition-colors duration-200 no-underline"
                        style={{ color: subColor }}
                      >
                        Design {n}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4
                  className="font-display text-sm tracking-[0.2em] uppercase mb-4"
                  style={{ color: headingColor }}
                >
                  Connect
                </h4>
                <div className="flex gap-4 mt-2">
                  {[
                    { Icon: PatreonIcon, label: 'Patreon' },
                    { Icon: InstagramIcon, label: 'Instagram' },
                    { Icon: TwitterIcon, label: 'X / Twitter' },
                    { Icon: YoutubeIcon, label: 'YouTube' },
                  ].map(({ Icon, label }) => (
                    <a
                      key={label}
                      href="#"
                      aria-label={label}
                      className="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200"
                      style={{
                        background: isDark ? 'rgba(234,179,8,0.08)' : 'rgba(161,98,7,0.06)',
                        border: `1px solid ${isDark ? 'rgba(234,179,8,0.12)' : 'rgba(161,98,7,0.1)'}`,
                      }}
                    >
                      <Icon color={iconColor} />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom bar */}
            <div
              className="mt-12 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4"
              style={{ borderColor: isDark ? 'rgba(234,179,8,0.08)' : 'rgba(161,98,7,0.06)' }}
            >
              <p className="font-body text-xs" style={{ color: subColor }}>
                &copy; 2026 Bastet Figures. All rights reserved.
              </p>
              <p className="font-body text-xs" style={{ color: subColor }}>
                Sculpted with devotion. Printed with precision.
              </p>
            </div>
          </div>
        </footer>

        {/* Mobile design nav - bottom bar for smaller screens */}
        <div
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 sm:hidden flex items-center gap-1 px-2 py-1.5 rounded-full"
          style={{
            background: isDark ? 'rgba(13,13,20,0.92)' : 'rgba(253,248,240,0.92)',
            backdropFilter: 'blur(12px)',
            border: `1px solid ${isDark ? 'rgba(234,179,8,0.15)' : 'rgba(161,98,7,0.1)'}`,
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
          }}
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <Link
              key={n}
              to={`/${n}`}
              className="w-8 h-8 rounded-full flex items-center justify-center font-body text-xs no-underline transition-colors duration-200"
              style={{
                color:
                  n === 1
                    ? isDark
                      ? '#0d0d14'
                      : '#fdf8f0'
                    : isDark
                      ? 'rgba(200,200,205,0.6)'
                      : 'rgba(78,58,26,0.6)',
                background:
                  n === 1
                    ? 'linear-gradient(135deg, #a16207, #eab308)'
                    : 'transparent',
              }}
            >
              {n}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
