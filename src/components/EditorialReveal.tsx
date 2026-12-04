import {
  ReactNode,
  RefObject,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useReducedMotion } from 'motion/react';
import {
  EditorialRevealVariant,
  getEditorialRevealTransition,
} from '../utils/editorialObserver';

interface EditorialObserverContextValue {
  scrollRootRef: RefObject<HTMLDivElement | null> | null;
  pageVisible: boolean;
}

const EditorialObserverContext = createContext<EditorialObserverContextValue>({
  scrollRootRef: null,
  pageVisible: true,
});

export function useEditorialPageActive(): boolean {
  const { pageVisible } = useContext(EditorialObserverContext);
  return pageVisible;
}

export function EditorialObserverScope({
  scrollRootRef = null,
  pageVisible = true,
  children,
}: {
  scrollRootRef?: RefObject<HTMLDivElement | null> | null;
  pageVisible?: boolean;
  children: ReactNode;
}) {
  return (
    <EditorialObserverContext.Provider value={{ scrollRootRef, pageVisible }}>
      {children}
    </EditorialObserverContext.Provider>
  );
}

interface EditorialRevealProps {
  variant?: EditorialRevealVariant;
  delayMs?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Observes editorial text sections and photo containers with IntersectionObserver
 * so each element fades and slides smoothly into view as the user scrolls
 * (or turns onto a visible magazine page).
 */
export function EditorialReveal({
  variant = 'text',
  delayMs = 0,
  className = '',
  children,
}: EditorialRevealProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollRootRef, pageVisible } = useContext(EditorialObserverContext);
  const elementRef = useRef<HTMLDivElement | null>(null);
  const [hasEntered, setHasEntered] = useState(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setHasEntered(true);
      return;
    }

    if (!pageVisible || hasEntered) return;

    if (!scrollRootRef) {
      setHasEntered(true);
      return;
    }

    const target = elementRef.current;
    if (!target) return;

    if (typeof window === 'undefined' || typeof IntersectionObserver !== 'function') {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            setHasEntered(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        root: scrollRootRef.current ?? null,
        threshold: 0.04,
        rootMargin: '0px 0px -2% 0px',
      }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [prefersReducedMotion, pageVisible, hasEntered, scrollRootRef]);

  const revealStyles = getEditorialRevealTransition(
    hasEntered,
    variant,
    delayMs,
    prefersReducedMotion
  );

  return (
    <div
      ref={elementRef}
      data-editorial-reveal={variant}
      data-in-view={hasEntered ? 'true' : 'false'}
      style={revealStyles}
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
