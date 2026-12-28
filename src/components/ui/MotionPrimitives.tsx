import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { motion, useInView, useScroll, useSpring } from 'framer-motion';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Bulletproof visibility hook:
 * - Triggers immediately if element is inside OR already scrolled past the viewport
 * - Uses IntersectionObserver with threshold: 0 and generous rootMargin
 * - Listens to scroll/resize as backup so fast scrolling never skips cards
 * - Always settles to visible even if IntersectionObserver fails
 */
function useAlwaysVisible(ref: React.RefObject<HTMLElement | null>): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;

    const revealIfReady = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      if (rect.top <= vh + 120) {
        setVisible(true);
        return true;
      }
      return false;
    };

    if (revealIfReady()) return;

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight + 120)) {
            setVisible(true);
            observer?.disconnect();
          }
        },
        { threshold: 0, rootMargin: '120px 0px 120px 0px' }
      );
      observer.observe(el);
    }

    const onScrollOrResize = () => {
      if (revealIfReady()) {
        observer?.disconnect();
        window.removeEventListener('scroll', onScrollOrResize);
        window.removeEventListener('resize', onScrollOrResize);
      }
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    // Safety fallback so content can never stay permanently invisible on any browser
    const fallbackTimer = window.setTimeout(() => {
      setVisible(true);
      observer?.disconnect();
    }, 1800);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.clearTimeout(fallbackTimer);
    };
  }, [ref, visible]);

  return visible;
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-50 bg-gradient-to-r from-brand-500 via-brand-400 to-signal-400 pointer-events-none"
      aria-hidden="true"
    />
  );
}

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 20,
  direction = 'up',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useAlwaysVisible(ref);

  const offset = {
    up: { x: 0, y },
    down: { x: 0, y: -y },
    left: { x: y, y: 0 },
    right: { x: -y, y: 0 },
    none: { x: 0, y: 0 },
  }[direction];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      animate={visible ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: offset.x, y: offset.y }}
      transition={{ duration: 0.5, delay: visible ? delay : 0, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const StaggerContext = createContext<{ visible: boolean; register: () => number }>({
  visible: true,
  register: () => 0,
});

export function StaggerGrid({
  children,
  className = '',
  stagger = 0.06,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useAlwaysVisible(ref);
  const counterRef = useRef(0);
  counterRef.current = 0;

  const register = () => {
    const idx = counterRef.current;
    counterRef.current += 1;
    return Math.min(idx * stagger, 0.36);
  };

  return (
    <StaggerContext.Provider value={{ visible, register }}>
      <div ref={ref} className={className}>
        {children}
      </div>
    </StaggerContext.Provider>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const { visible, register } = useContext(StaggerContext);
  const delayRef = useRef<number | null>(null);
  if (delayRef.current === null) {
    delayRef.current = register();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={
        visible
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 18, scale: 0.985 }
      }
      transition={{
        duration: 0.45,
        delay: visible ? (delayRef.current ?? 0) : 0,
        ease: EASE_OUT_EXPO,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView) return;
    const match = value.match(/^(\d+)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }
    const target = Number(match[1]);
    const suffix = match[2] || '';
    const duration = 1000;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      setDisplay(`${current}${suffix}`);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return <span ref={ref}>{display}</span>;
}

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0.01 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}
