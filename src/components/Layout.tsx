import { useEffect, useRef, useState } from 'react';
import { Link, usePath } from '@/router';
import { Menu, X } from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
}

const navItems: NavItem[] = [
  { to: '/directory', label: 'Find a counter' },
  { to: '/#how', label: 'How it works' },
  { to: '/dashboard', label: 'Example dashboard' },
];

const CONTACT_EMAIL = 'deafverified0@gmail.com';

function Logo({ className = 'h-11' }: { className?: string }) {
  return (
    <Link to="/" className="flex shrink-0 items-center rounded-xl" ariaLabel="Deaf-Verified home">
      <img src="/deaf-verified-logo.svg" alt="Deaf-Verified" className={`${className} w-auto`} />
    </Link>
  );
}

export function Header() {
  const path = usePath();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const onCounterPage = path.startsWith('/b/') || path === '/c';

  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  useEffect(() => {
    if (!menuOpen) return;
    firstLinkRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const isActive = (to: string) => !to.startsWith('/#') && (path === to || path.startsWith(to + '/'));

  // A customer who scanned a counter QR code needs the board, not the site menu.
  if (onCounterPage) {
    return (
      <header className="no-print border-b border-navy/10 bg-cream">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Logo className="h-9" />
          <Link
            to="/directory"
            className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold text-navy-soft transition-colors duration-150 hover:bg-navy/5 hover:text-navy"
          >
            Other counters
          </Link>
        </div>
      </header>
    );
  }

  const linkClass = (to: string) =>
    `inline-flex min-h-11 items-center rounded-full px-4 font-bold transition-colors duration-150 ${
      isActive(to) ? 'bg-navy/[0.07] text-navy' : 'text-navy-soft hover:text-navy'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-navy/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo />

        <nav aria-label="Main navigation" className="hidden items-center gap-1 min-[900px]:flex">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={linkClass(item.to)}
              ariaLabel={isActive(item.to) ? `${item.label} (current page)` : item.label}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/start"
            className="hidden min-h-11 items-center rounded-full bg-teal px-5 font-bold text-white transition-colors duration-150 hover:bg-teal-dark sm:inline-flex"
          >
            Create a counter
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-navy transition-colors duration-150 hover:bg-navy/5 min-[900px]:hidden"
          >
            {menuOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Mobile navigation" className="border-t border-navy/10 min-[900px]:hidden">
          <ul className="mx-auto max-w-6xl space-y-1 px-4 py-3 sm:px-6">
            {[{ to: '/start', label: 'Create a counter' }, ...navItems].map((item, index) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  ref={index === 0 ? firstLinkRef : undefined}
                  className={`flex min-h-12 items-center rounded-2xl px-4 font-bold ${
                    index === 0 ? 'bg-teal text-white' : isActive(item.to) ? 'bg-navy/[0.07]' : 'hover:bg-navy/5'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="no-print mt-20 bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <img src="/deaf-verified-logo-on-navy.svg" alt="Deaf-Verified" className="h-10 w-auto" />
          <p className="mt-4 text-white/80">
            A Deaf-led pilot in Nairobi. QR phrase boards with Kenyan Sign Language
            clips, so the first conversation at any counter is easy.
          </p>
        </div>
        <div>
          <h2 className="font-bold">For businesses</h2>
          <ul className="mt-3 space-y-2 text-white/80">
            <li><Link to="/start" className="hover:text-white hover:underline">Create a counter</Link></li>
            <li><Link to="/dashboard" className="hover:text-white hover:underline">Example dashboard</Link></li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Nairobi pilot')}`} className="hover:text-white hover:underline">
                Request a pilot visit
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="font-bold">For customers</h2>
          <ul className="mt-3 space-y-2 text-white/80">
            <li><Link to="/directory" className="hover:text-white hover:underline">Find a counter</Link></li>
            <li><Link to="/#how" className="hover:text-white hover:underline">How it works</Link></li>
            <li><a href={`mailto:${CONTACT_EMAIL}`} className="break-all hover:text-white hover:underline">{CONTACT_EMAIL}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-white/60 sm:px-6">
          Directory listings are examples during the pilot. We don&apos;t collect personal
          data. Not an interpreter: for medical, legal or money matters, book a qualified
          KSL interpreter.
        </p>
      </div>
    </footer>
  );
}
