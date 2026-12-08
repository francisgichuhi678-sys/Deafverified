import {
  useEffect,
  useState,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';

function getCurrentPath(): string {
  // Static hosts may add a trailing slash (/start/) or .html; treat them as the same route.
  const pathname =
    window.location.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  return pathname + window.location.hash;
}

const listeners = new Set<() => void>();

export function navigate(to: string): void {
  const [targetPath, targetHash] = to.split('#');
  const [currentPath, currentHash] = getCurrentPath().split('#');
  if (targetPath === currentPath && targetHash === currentHash) return;
  if (targetPath === currentPath && targetHash) {
    const target = document.getElementById(targetHash);
    target?.scrollIntoView();
    return;
  }
  window.history.pushState({}, '', to);
  listeners.forEach((listener) => listener());
  if (targetHash) {
    requestAnimationFrame(() => {
      document.getElementById(targetHash)?.scrollIntoView();
    });
  }
}

export function usePath(): string {
  const [path, setPath] = useState<string>(getCurrentPath);

  useEffect(() => {
    const update = () => setPath(getCurrentPath());
    listeners.add(update);
    window.addEventListener('popstate', update);
    return () => {
      listeners.delete(update);
      window.removeEventListener('popstate', update);
    };
  }, []);

  return path;
}
interface LinkProps {
  to: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  onClick?: () => void;
  ref?: Ref<HTMLAnchorElement>;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { to, children, className, ariaLabel, onClick },
  ref
) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    onClick?.();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} className={className} aria-label={ariaLabel} ref={ref}>
      {children}
    </a>
  );
});
