import { useEffect, useRef, type ReactNode } from 'react';
import { Header, Footer } from '@/components/Layout';
import { usePath } from '@/router';
import { StagingBanner } from '@/components/StagingBanner';

interface AppShellProps {
  title: string;
  children: ReactNode;
}

export function AppShell({ title, children }: AppShellProps) {
  const path = usePath();
  const mainRef = useRef<HTMLElement>(null);
  const route = path.split('#')[0];
  const isCounterPage = (route.startsWith('/b/') && !route.endsWith('/card')) || route === '/c';
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [path]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <StagingBanner />
      <Header />
      <main
        id="main-content"
        ref={mainRef}
        className="flex-1"
        tabIndex={-1}
      >
        <h1 className="sr-only">{title}</h1>
        {children}
      </main>
      {!isCounterPage && <Footer />}
    </div>
  );
}
