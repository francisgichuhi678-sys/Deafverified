import { useEffect } from 'react';
import { AppShell } from '@/components/AppShell';
import { LandingPage } from '@/pages/LandingPage';
import { BusinessPage } from '@/pages/BusinessPage';
import { PhraseCardPage } from '@/pages/PhraseCardPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DirectoryPage } from '@/pages/DirectoryPage';
import { StartPage } from '@/pages/StartPage';
import { decodeCounter } from '@/lib/share';
import { usePath } from '@/router';
import { getBusinessBySlug } from '@/lib/storage';

function titleForPath(rawPath: string): string {
  const path = rawPath.split('#')[0];
  if (path === '/') {
    return 'Deaf-Verified | Every counter, ready for every customer';
  }
  if (path.startsWith('/b/')) {
    const isCard = path.endsWith('/card');
    const business = getBusinessBySlug(
      path.replace(/^\/b\//, '').replace(/\/card$/, '')
    );
    if (!business) return 'Business not found | Deaf-Verified';
    return isCard
      ? `Phrase card — ${business.name} | Deaf-Verified`
      : `${business.name} - KSL phrase board | Deaf-Verified`;
  }
  if (path === '/c') {
    const counter = decodeCounter(window.location.search);
    return counter
      ? `${counter.n} - KSL phrase board | Deaf-Verified`
      : 'Counter not found | Deaf-Verified';
  }
  if (path === '/start') return 'Create your counter | Deaf-Verified';
  if (path === '/dashboard') return 'Business dashboard | Deaf-Verified';
  if (path === '/directory') return 'Directory | Deaf-Verified';
  return 'Page not found | Deaf-Verified';
}

export default function App() {
  const rawPath = usePath();
  const path = rawPath.split('#')[0];
  const hash = rawPath.includes('#') ? rawPath.split('#')[1] : null;

  useEffect(() => {
    document.title = titleForPath(path);
  }, [path]);

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash);
    target?.scrollIntoView();
  }, [hash]);

  const page = (() => {
    switch (path) {
      case '/':
        return <LandingPage />;
      case path.startsWith('/b/') ? path : '/__nomatch__':
        return path.endsWith('/card') ? (
          <PhraseCardPage />
        ) : (
          <BusinessPage />
        );
      case '/c':
        return <BusinessPage />;
      case '/start':
        return <StartPage />;
      case '/dashboard':
        return <DashboardPage />;
      case '/directory':
        return <DirectoryPage />;
      default:
        return (
          <AppShell title="Page not found">
            <p>We could not find that page.</p>
          </AppShell>
        );
    }
  })();

  return page;
}
