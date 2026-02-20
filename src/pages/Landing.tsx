import { useState, useEffect, useRef, type ReactNode } from 'react';
import { useDarkMode } from '../hooks/useDarkMode';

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
   TYPES
   ────────────────────────────────────────────── */

interface GumroadProduct {
  name: string;
  thumbnail_url: string | null;
  price_cents: number;
  currency_code: string;
  url: string;
  permalink: string;
  description: string;
  term: string; // extracted from description, e.g. "January"
}

function extractTerm(description: string): string {
  const match = description.match(/part of (\w+) Term/i);
  return match ? match[1] : 'Unknown';
}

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

const GUMROAD_URL =
  'https://bastetfigures.gumroad.com/products/search?sort=newest&user_id=2160535053862&section_id=tCou3vtQ4lrZgQ6TWdttKw%3D%3D&&min_price=16&max_price=20';
const CORS_PROXY = 'https://corsproxy.io/?url=';

type RawProduct = Omit<GumroadProduct, 'term'>;

function annotate(raw: RawProduct[]): GumroadProduct[] {
  return raw.map((p) => ({ ...p, term: extractTerm(p.description) }));
}

function useGumroadProducts() {
  const [products, setProducts] = useState<GumroadProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      setLoading(true);
      setError(false);

      // Attempt 1: direct fetch
      try {
        const res = await fetch(GUMROAD_URL);
        if (!res.ok) throw new Error('Direct fetch failed');
        const json = await res.json() as { products?: RawProduct[] };
        if (!cancelled) {
          setProducts(annotate(json.products ?? []));
          setLoading(false);
          return;
        }
      } catch {
        // Fall through to CORS proxy
      }

      // Attempt 2: CORS proxy fallback
      try {
        const proxied = await fetch(CORS_PROXY + encodeURIComponent(GUMROAD_URL));
        if (!proxied.ok) throw new Error('Proxy fetch failed');
        const json = await proxied.json() as { products?: RawProduct[] };
        if (!cancelled) {
          setProducts(annotate(json.products ?? []));
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError(true);
          setLoading(false);
        }
      }
    }

    void fetchProducts();
    return () => { cancelled = true; };
  }, []);

  // Group all products by term month
  const byTerm = products.reduce<Record<string, GumroadProduct[]>>((acc, p) => {
    (acc[p.term] ??= []).push(p);
    return acc;
  }, {});

  // The 9 most-recent for the featured gallery
  const featured = products.slice(-9);

  return { products: featured, byTerm, loading, error };
}

/* ──────────────────────────────────────────────
   SUB-COMPONENTS
   ────────────────────────────────────────────── */

/* --- Golden Particles --- */
const PARTICLE_DATA = Array.from({ length: 35 }, (_, i) => ({
  id: i,
  left: (i * 97 + 13) % 100,          // deterministic spread
  delay: (i * 1.7) % 6,
  duration: 3 + (i * 0.4) % 4,
  size: 2 + (i * 0.3) % 4,
}));

function GoldenParticles({ count = 30 }: { count?: number }) {
  const particles = PARTICLE_DATA.slice(0, count);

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
function Column({ side, isDark }: { side: 'left' | 'right'; isDark: boolean }) {
  const isLeft = side === 'left';

  // Colour tokens that shift with theme
  const gold      = isDark ? 'rgba(234,179,8,'  : 'rgba(161,98,7,';
  const highlight = isDark ? 'rgba(254,249,195,' : 'rgba(253,230,138,';
  const shadow    = isDark ? 'rgba(113,63,18,'   : 'rgba(92,50,10,';

  // Shaft: simulate a round cylinder with a 5-stop gradient
  // left column: light comes from the left, right column: from the right
  const shaftGradient = isLeft
    ? `linear-gradient(90deg,
        ${highlight}0.55) 0%,
        ${gold}0.45) 18%,
        ${gold}0.28) 42%,
        ${shadow}0.18) 72%,
        ${shadow}0.05) 100%)`
    : `linear-gradient(270deg,
        ${highlight}0.55) 0%,
        ${gold}0.45) 18%,
        ${gold}0.28) 42%,
        ${shadow}0.18) 72%,
        ${shadow}0.05) 100%)`;

  // Fade the whole column out toward the inner edge so it doesn't cut into content
  const fadeGradient = isLeft
    ? `linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 100%)`
    : `linear-gradient(270deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 100%)`;

  // Fluting: 5 lines, brighter in the centre of the shaft, dimmer toward edges
  const flutes = [
    { pos: 12, opacity: 0.18 },
    { pos: 28, opacity: 0.30 },
    { pos: 48, opacity: 0.40 },
    { pos: 67, opacity: 0.28 },
    { pos: 82, opacity: 0.16 },
  ];

  return (
    <div
      className={`absolute top-0 bottom-0 ${isLeft ? 'left-0' : 'right-0'} w-20 sm:w-28 md:w-36 lg:w-44 pointer-events-none hidden md:block`}
      style={{ maskImage: fadeGradient, WebkitMaskImage: fadeGradient }}
      aria-hidden="true"
    >
      {/* Cylinder shaft */}
      <div className="absolute inset-0" style={{ background: shaftGradient }} />

      {/* Fluting grooves */}
      {flutes.map(({ pos, opacity }, i) => (
        <div
          key={i}
          className="absolute top-12 bottom-10"
          style={{
            [isLeft ? 'left' : 'right']: `${pos}%`,
            width: 1,
            background: `linear-gradient(180deg,
              transparent 0%,
              ${gold}${opacity}) 8%,
              ${gold}${opacity}) 92%,
              transparent 100%)`,
          }}
        />
      ))}

      {/* Capital — abacus slab */}
      <div
        className="absolute top-0 w-full"
        style={{
          height: 6,
          background: `linear-gradient(${isLeft ? '90deg' : '270deg'}, ${highlight}0.7) 0%, ${gold}0.4) 60%, transparent 100%)`,
        }}
      />
      {/* Capital — echinus (curved widening below slab) */}
      <div
        className="absolute w-full"
        style={{
          top: 6,
          height: 40,
          background: `linear-gradient(180deg,
            ${gold}0.35) 0%,
            ${gold}0.20) 60%,
            transparent 100%)`,
          clipPath: isLeft
            ? 'polygon(0 0, 90% 0, 100% 100%, 0 100%)'
            : 'polygon(10% 0, 100% 0, 100% 100%, 0 100%)',
        }}
      />
      {/* Capital — neck ring */}
      <div
        className="absolute w-full"
        style={{
          top: 44,
          height: 2,
          background: `linear-gradient(${isLeft ? '90deg' : '270deg'}, ${gold}0.5) 0%, transparent 100%)`,
        }}
      />

      {/* Base — torus (rounded moulding) */}
      <div
        className="absolute bottom-6 w-full"
        style={{
          height: 2,
          background: `linear-gradient(${isLeft ? '90deg' : '270deg'}, ${gold}0.45) 0%, transparent 100%)`,
        }}
      />
      {/* Base — plinth slab */}
      <div
        className="absolute bottom-0 w-full"
        style={{
          height: 6,
          background: `linear-gradient(${isLeft ? '90deg' : '270deg'}, ${highlight}0.5) 0%, ${gold}0.3) 60%, transparent 100%)`,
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
  imageUrl,
  href,
  term,
}: {
  title: string;
  subtitle: string;
  gradient: string;
  isDark: boolean;
  delay: number;
  imageUrl?: string;
  href?: string;
  term?: string;
}) {
  const { ref, inView } = useInView(0.15);
  const [hovered, setHovered] = useState(false);

  const cardContent = (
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
      {/* Image or gradient placeholder */}
      <div
        className="aspect-3/4 w-full relative overflow-hidden"
        style={{ background: imageUrl ? undefined : gradient }}
      >
        {imageUrl && (
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        )}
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
        {/* Term badge */}
        {term && term !== 'Unknown' && (
          <div
            className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-body tracking-wider"
            style={{
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(6px)',
              color: '#facc15',
              border: '1px solid rgba(234,179,8,0.35)',
            }}
          >
            {term}
          </div>
        )}
        {/* "Preview" badge — only for gradient placeholders */}
        {!imageUrl && (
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
        )}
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
          className="font-display text-lg tracking-wide truncate"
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
  );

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
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="block no-underline">
          {cardContent}
        </a>
      ) : (
        cardContent
      )}
    </div>
  );
}

/* --- Sculpt Skeleton Grid --- */
function SculptSkeletonGrid({ isDark }: { isDark: boolean }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          className="relative rounded-lg overflow-hidden border-2"
          style={{ borderColor: isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.1)' }}
        >
          <div
            className="aspect-3/4 w-full"
            style={{
              background: isDark
                ? 'linear-gradient(90deg, rgba(42,36,20,0.4) 0%, rgba(26,26,36,0.6) 50%, rgba(42,36,20,0.4) 100%)'
                : 'linear-gradient(90deg, rgba(245,234,214,0.6) 0%, rgba(253,248,240,0.8) 50%, rgba(245,234,214,0.6) 100%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.8s ease-in-out infinite',
            }}
          />
          <div
            className="p-4"
            style={{ background: isDark ? 'rgba(26,26,36,0.95)' : 'rgba(253,248,240,0.95)' }}
          >
            <div
              className="h-4 rounded mb-2 w-3/4"
              style={{
                background: isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.1)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.8s ease-in-out infinite',
              }}
            />
            <div
              className="h-3 rounded w-1/2"
              style={{
                background: isDark ? 'rgba(234,179,8,0.07)' : 'rgba(161,98,7,0.07)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.8s ease-in-out infinite',
              }}
            />
          </div>
        </div>
      ))}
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
  icon: string; // path to image in /public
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
        <div className="flex justify-center mb-3">
          <img src={icon} alt="" className="w-16 h-16 object-contain" draggable={false} />
        </div>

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
  gradient,
  isDark,
  delay,
  imageUrl,
  href,
}: {
  title: string;
  gradient: string;
  isDark: boolean;
  delay: number;
  imageUrl?: string;
  href?: string;
}) {
  const { ref, inView } = useInView(0.15);
  const [hovered, setHovered] = useState(false);

  const inner = (
    <div
      className="relative rounded-xl overflow-hidden aspect-square"
      style={{
        border: `1px solid ${isDark ? 'rgba(234,179,8,0.2)' : 'rgba(161,98,7,0.15)'}`,
        boxShadow: hovered
          ? '0 0 30px rgba(234,179,8,0.2), 0 10px 40px rgba(0,0,0,0.3)'
          : '0 4px 20px rgba(0,0,0,0.15)',
      }}
    >
      {imageUrl ? (
        <img src={imageUrl} alt={title} className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <div className="absolute inset-0" style={{ background: gradient }} />
      )}
      {/* Overlay */}
      <div
        className="absolute inset-0 flex flex-col items-end justify-end p-3 transition-all duration-500"
        style={{
          background: hovered
            ? 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 60%)'
            : 'linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 50%)',
        }}
      >
        <div
          className="font-display text-sm tracking-wider uppercase truncate w-full text-right"
          style={{ color: '#fef9c3', textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}
        >
          {title}
        </div>
      </div>
      {/* Corner decorations on hover */}
      {hovered && (
        <>
          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2" style={{ borderColor: 'rgba(234,179,8,0.6)' }} />
          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2" style={{ borderColor: 'rgba(234,179,8,0.6)' }} />
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2" style={{ borderColor: 'rgba(234,179,8,0.6)' }} />
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2" style={{ borderColor: 'rgba(234,179,8,0.6)' }} />
        </>
      )}
    </div>
  );

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative cursor-pointer"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? (hovered ? 'scale(1.03)' : 'scale(1)') : 'translateY(30px) scale(0.95)',
        transition: `all 0.6s ease-out ${inView ? '0s' : `${delay}s`}`,
      }}
    >
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="block no-underline">
          {inner}
        </a>
      ) : (
        inner
      )}
    </div>
  );
}

/* --- Collaboration Mystery Card --- */
function CollaborationCard({ isDark, delay }: { isDark: boolean; delay: number }) {
  const { ref, inView } = useInView(0.15);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative cursor-default"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? (hovered ? 'scale(1.03)' : 'scale(1)') : 'translateY(30px) scale(0.95)',
        transition: `all 0.6s ease-out ${inView ? '0s' : `${delay}s`}`,
      }}
    >
      <div
        className="relative rounded-xl overflow-hidden aspect-square"
        style={{
          border: `1px dashed ${isDark ? 'rgba(234,179,8,0.35)' : 'rgba(161,98,7,0.3)'}`,
          boxShadow: hovered
            ? '0 0 30px rgba(234,179,8,0.15), 0 10px 40px rgba(0,0,0,0.3)'
            : '0 4px 20px rgba(0,0,0,0.15)',
          background: isDark
            ? 'linear-gradient(135deg, rgba(26,26,36,0.9) 0%, rgba(42,36,20,0.6) 100%)'
            : 'linear-gradient(135deg, rgba(253,248,240,0.9) 0%, rgba(254,249,195,0.4) 100%)',
        }}
      >
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle, ${isDark ? 'rgba(234,179,8,0.06)' : 'rgba(161,98,7,0.05)'} 1px, transparent 1px)`,
            backgroundSize: '20px 20px',
          }}
        />
        {/* Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
          <div
            className="text-4xl font-display leading-none select-none"
            style={{
              color: isDark ? 'rgba(234,179,8,0.5)' : 'rgba(161,98,7,0.4)',
              textShadow: hovered ? '0 0 20px rgba(234,179,8,0.4)' : 'none',
              transition: 'text-shadow 0.4s ease',
            }}
          >
            ?
          </div>
          <div
            className="font-display text-xs tracking-[0.2em] uppercase text-center"
            style={{ color: isDark ? 'rgba(234,179,8,0.6)' : 'rgba(161,98,7,0.55)' }}
          >
            Collaboration
          </div>
        </div>
        {/* Corner decorations on hover */}
        {hovered && (
          <>
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2" style={{ borderColor: 'rgba(234,179,8,0.5)' }} />
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2" style={{ borderColor: 'rgba(234,179,8,0.5)' }} />
            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2" style={{ borderColor: 'rgba(234,179,8,0.5)' }} />
            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2" style={{ borderColor: 'rgba(234,179,8,0.5)' }} />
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
        <img src="/logo.webp" alt="Bastet Figures" className="h-10 w-auto" />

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


function FacebookIcon({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function DiscordIcon({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={color}>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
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


/* ──────────────────────────────────────────────
   MAIN COMPONENT
   ────────────────────────────────────────────── */

export default function Design1() {
  const { isDark, toggle } = useDarkMode();
  const scrollY = useScrollY();
  const [mounted, setMounted] = useState(false);
  const { products, byTerm, loading, error } = useGumroadProducts();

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
          <Column side="left" isDark={isDark} />
          <Column side="right" isDark={isDark} />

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
            <div
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.95)',
                transition: 'opacity 1s ease-out 0.4s, transform 1s ease-out 0.4s',
                display: 'inline-block',
              }}
            >
              <h1
                className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-[0.15em] uppercase leading-none"
                style={{
                  display: 'inline-block',
                  background: isDark
                    ? 'linear-gradient(135deg, #fef9c3 0%, #facc15 30%, #a16207 80%, #713f12 100%)'
                    : 'linear-gradient(135deg, #713f12 0%, #a16207 30%, #ca8a04 60%, #eab308 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  color: 'transparent',
                  textShadow: 'none',
                  transition: 'background 0.4s ease',
                }}
              >
                Bastet
                <br />
                Figures
              </h1>
            </div>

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

            {/* CTA Buttons */}
            <div
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: 'all 0.8s ease-out 1s',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1rem',
                justifyContent: 'center',
                alignItems: 'center',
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
              <a
                href="https://www.patreon.com/bastet"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block relative font-display text-sm sm:text-base tracking-[0.3em] uppercase px-10 py-4 rounded-lg no-underline transition-all duration-300"
                style={{
                  background: 'transparent',
                  color: isDark ? '#facc15' : '#a16207',
                  border: `1.5px solid ${isDark ? 'rgba(234,179,8,0.5)' : 'rgba(161,98,7,0.5)'}`,
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLAnchorElement).style.background = isDark
                    ? 'rgba(234,179,8,0.1)'
                    : 'rgba(161,98,7,0.08)';
                  (e.currentTarget as HTMLAnchorElement).style.borderColor = isDark
                    ? 'rgba(234,179,8,0.8)'
                    : 'rgba(161,98,7,0.8)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
                  (e.currentTarget as HTMLAnchorElement).style.borderColor = isDark
                    ? 'rgba(234,179,8,0.5)'
                    : 'rgba(161,98,7,0.5)';
                }}
              >
                Join on Patreon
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

          {loading && <SculptSkeletonGrid isDark={isDark} />}

          {!loading && error && (
            <p
              className="text-center font-body text-sm py-16"
              style={{ color: isDark ? 'rgba(200,200,205,0.5)' : 'rgba(78,58,26,0.5)' }}
            >
              Could not load sculpts. Visit{' '}
              <a
                href="https://bastetfigures.gumroad.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: isDark ? '#facc15' : '#a16207' }}
              >
                our Gumroad page
              </a>{' '}
              to see our collection.
            </p>
          )}

          {!loading && !error && products.length === 0 && (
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
          )}

          {!loading && !error && products.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {products.map((p, i) => (
                <SculptCard
                  key={p.permalink}
                  title={p.name}
                  subtitle={`€${(p.price_cents / 100).toFixed(2)}`}
                  gradient={sculpts[i % sculpts.length]?.gradient ?? 'linear-gradient(135deg, #1a1a24, #3a3a4a)'}
                  imageUrl={p.thumbnail_url ?? undefined}
                  href={p.url}
                  term={p.term !== 'Unknown' ? p.term : undefined}
                  isDark={isDark}
                  delay={i * 0.1}
                />
              ))}
            </div>
          )}
        </Section>

        {/* ═══════════════ STORE BANNER ═══════════════ */}
        <div
          className="py-5 px-4 mb-20"
          style={{
            borderTop: `1px solid ${isDark ? 'rgba(234,179,8,0.08)' : 'rgba(161,98,7,0.07)'}`,
            borderBottom: `1px solid ${isDark ? 'rgba(234,179,8,0.08)' : 'rgba(161,98,7,0.07)'}`,
            background: isDark
              ? 'linear-gradient(90deg, transparent 0%, rgba(234,179,8,0.03) 50%, transparent 100%)'
              : 'linear-gradient(90deg, transparent 0%, rgba(161,98,7,0.03) 50%, transparent 100%)',
          }}
        >
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <span
              className="font-body text-xs tracking-[0.2em] uppercase shrink-0"
              style={{ color: subColor }}
            >
              Also available on
            </span>
            {[
              { label: 'Gumroad', href: 'https://bastetfigures.gumroad.com' },
              { label: 'Cults3D', href: 'https://cults3d.com/en/users/BastetFigures/creations' },
              { label: 'MyMiniFactory', href: 'https://www.myminifactory.com/users/bastetfigures?show=tribe' },
              { label: 'CGTrader', href: 'https://www.cgtrader.com/bastetfigures' },
            ].map(({ label, href }, i, arr) => (
              <span key={label} className="flex items-center gap-6">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body text-sm tracking-wider no-underline transition-colors duration-200"
                  style={{ color: headingColor }}
                >
                  {label}
                </a>
                {i < arr.length - 1 && (
                  <span style={{ color: subColor }}>·</span>
                )}
              </span>
            ))}
          </div>
        </div>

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
              Two sacred tiers to match your devotion. Join the fellowship and receive new sculpts every month.
            </p>
            <div
              className="mx-auto mt-6 h-px w-24"
              style={{
                background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(234,179,8,0.4)' : 'rgba(161,98,7,0.3)'}, transparent)`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-3xl mx-auto">
            <PricingTier
              name="Sacred Feline"
              price="€9"
              icon="/sacred_feline.webp"
              features={[
                '6 Premium models Welcome Pack (rotative)',
                '3 high-quality models monthly + extras',
                'Partnership model included (if available)',
                "Previous month's models included",
                'Suggest & vote on next month\'s project',
                '50% discount on all previously released models',
                'Personal use only — no commercial rights',
                'Discord community access',
              ]}
              isDark={isDark}
              delay={0}
            />
            <PricingTier
              name="Eye of Bastet"
              price="€12"
              icon="/eye_of_bastet.webp"
              highlighted
              features={[
                'Everything in Sacred Feline, plus:',
                'Permission to sell physical prints',
                'From 3rd consecutive month: request any previous model',
                'Discord community access',
              ]}
              isDark={isDark}
              delay={0.1}
            />
          </div>
        </Section>

        {/* ═══════════════ MONTHLY COLLECTION ═══════════════ */}
        {(() => {
          const PREV_MONTH = 'January';
          const monthItems = byTerm[PREV_MONTH] ?? [];
          if (loading || monthItems.length === 0) return null;
          return (
            <>
              <Divider isDark={isDark} />
              <Section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto" id="collection">
                <div className="text-center mb-16">
                  <div
                    className="inline-block px-4 py-1.5 rounded-full text-xs font-body tracking-[0.3em] uppercase mb-10"
                    style={{
                      background: isDark ? 'rgba(234,179,8,0.1)' : 'rgba(161,98,7,0.08)',
                      color: isDark ? '#facc15' : '#a16207',
                      border: `1px solid ${isDark ? 'rgba(234,179,8,0.2)' : 'rgba(161,98,7,0.15)'}`,
                    }}
                  >
                    {PREV_MONTH} 2026
                  </div>
                  <h2
                    className="font-display text-3xl sm:text-4xl md:text-5xl tracking-[0.15em] uppercase"
                    style={{ color: headingColor }}
                  >
                    Last Month's Collection
                  </h2>
                  <p className="font-body text-sm sm:text-base mt-4 max-w-xl mx-auto" style={{ color: subColor }}>
                    A glimpse at {PREV_MONTH}'s divine offerings. Subscribe to unlock the full collection every month.
                  </p>
                  <div
                    className="mx-auto mt-6 h-px w-24"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(234,179,8,0.4)' : 'rgba(161,98,7,0.3)'}, transparent)`,
                    }}
                  />
                </div>

                <div className="flex flex-wrap justify-center gap-4 md:gap-6">
                  {monthItems.map((p, i) => (
                    <div key={p.permalink} className="w-[calc(50%-8px)] sm:w-[calc(33.333%-11px)] md:w-56">
                      <CollectionCard
                        title={p.name}
                        gradient={sculpts[i % sculpts.length]?.gradient ?? 'linear-gradient(135deg, #1a1a24, #3a3a4a)'}
                        imageUrl={p.thumbnail_url ?? undefined}
                        href={p.url}
                        isDark={isDark}
                        delay={i * 0.08}
                      />
                    </div>
                  ))}
                  {/* Collaboration mystery card */}
                  <div className="w-[calc(50%-8px)] sm:w-[calc(33.333%-11px)] md:w-56">
                    <CollaborationCard isDark={isDark} delay={monthItems.length * 0.08} />
                  </div>
                </div>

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
                    {monthItems.length} {monthItems.length === 1 ? 'Model' : 'Models'} in {PREV_MONTH} + 1 Collaboration
                  </div>
                  <div className="font-body text-sm mt-1" style={{ color: subColor }}>
                    All pre-supported and ready to print
                  </div>
                </div>
              </Section>
            </>
          );
        })()}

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
              Join a community of printers and painters who have made Bastet Figures their monthly ritual.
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
              New collections drop by the end of every month. Subscribe today and receive instant access to previous month's divine offerings.
            </p>
            <a
              href="https://www.patreon.com/cw/bastetfigures"
              target="_blank"
              rel="noopener noreferrer"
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
            <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12">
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
                  Premium 3D sculpts for the discerning collector and resin printer.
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

              {/* Stores column */}
              <div>
                <h4
                  className="font-display text-sm tracking-[0.2em] uppercase mb-4"
                  style={{ color: headingColor }}
                >
                  Stores
                </h4>
                <ul className="space-y-2">
                  {[
                    { label: 'Gumroad', href: 'https://bastetfigures.gumroad.com' },
                    { label: 'Cults3D', href: 'https://cults3d.com/en/users/BastetFigures/creations' },
                    { label: 'MyMiniFactory', href: 'https://www.myminifactory.com/users/bastetfigures?show=tribe' },
                    { label: 'CGTrader', href: 'https://www.cgtrader.com/bastetfigures' },
                  ].map(({ label, href }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-body text-sm transition-colors duration-200 no-underline inline-flex items-center gap-1"
                        style={{ color: subColor }}
                      >
                        {label}
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" style={{ opacity: 0.5 }}>
                          <path d="M2 8L8 2M8 2H4M8 2V6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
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
                  Connect
                </h4>
                <div className="flex gap-4 mt-2">
                  {[
                    { Icon: PatreonIcon, label: 'Patreon', href: 'https://www.patreon.com/cw/bastetfigures' },
                    { Icon: InstagramIcon, label: 'Instagram', href: 'https://www.instagram.com/bastetfigures' },
                    { Icon: FacebookIcon, label: 'Facebook', href: 'https://www.facebook.com/bastetfigures' },
                    { Icon: DiscordIcon, label: 'Discord', href: 'https://discord.com/invite/cY5DCjfKq5' },
                  ].map(({ Icon, label, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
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

      </div>
    </>
  );
}
