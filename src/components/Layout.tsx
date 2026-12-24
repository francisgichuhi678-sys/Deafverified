import { useEffect, useRef, useState } from 'react';
import { Link, usePath } from '@/router';
import { useRole, type Role } from '@/lib/role';
import { Menu, X } from 'lucide-react';
import { ACCOUNTS_ENABLED } from '@/lib/accounts';
import { DisplaySettings } from '@/components/DisplaySettings';

interface NavItem {
  to: string;
  label: string;
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Create a counter' },
  { to: '/directory', label: 'Find a counter' },
  { to: '/b/afya-bora-clinic', label: 'Example counter' },
  // Business sign-in only appears where accounts are switched on (staging for now).
  ...(ACCOUNTS_ENABLED ? [{ to: '/account', label: 'Business account' }] : []),
];

const CONTACT_EMAIL = 'deafverified0@gmail.com';

function Logo({ className = 'h-11', px = 44 }: { className?: string; px?: number }) {
  return (
    <Link to="/" className="flex shrink-0 items-center rounded-lg" ariaLabel="Deaf-Verified home">
      {/* Fixed pixel height: the logo stays the same size when the reader picks larger text. */}
      <img src="/deaf-verified-logo.svg" alt="Deaf-Verified" className={`${className} w-auto`} style={{ height: px }} />
    </Link>
  );
}

/** Business / Deaf Customer perspective switch. */
export function RoleSwitch({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const [role, setRole] = useRole();
  const options: { value: Role; label: string; active: string }[] = [
    { value: 'business', label: 'Business', active: 'bg-navy text-white' },
    { value: 'customer', label: 'Deaf Customer', active: 'bg-teal text-white' },
  ];
  return (
    <div
      role="group"
      aria-label="Switch perspective"
      className="inline-flex shrink-0 rounded-xl border border-line bg-white p-1 shadow-sm"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={role === o.value}
          onClick={() => setRole(o.value)}
          className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-lg font-semibold transition-colors duration-150 ${
            size === 'sm' ? 'px-2.5 text-[0.8rem]' : 'px-3.5 text-sm'
          } ${role === o.value ? o.active : 'text-navy-soft hover:text-navy'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const path = usePath();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const onCounterPage = (path.startsWith('/b/') && !path.endsWith('/card')) || path === '/c' || path.startsWith('/v/');
  const onHome = path === '/';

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

  const isActive = (to: string) => path === to || (to === '/dashboard' && path === '/start');

  // A customer who scanned a counter QR code needs the board, not the site menu.
  if (onCounterPage) {
    return (
      <header className="no-print border-b border-line bg-white">
        <div className="relative mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 sm:px-6">
          <Logo className="h-9" px={34} />
          <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-1">
            <DisplaySettings />
            <Link to="/directory" className="btn btn-ghost px-3 text-sm text-navy-soft">
              Other counters
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5 sm:px-6">
        <Logo className="h-10" px={38} />

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive(item.to) ? 'page' : undefined}
              className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors duration-150 ${
                isActive(item.to) ? 'bg-navy/[0.06] text-navy' : 'text-navy-soft hover:bg-navy/[0.04] hover:text-navy'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <span className="hidden sm:block">
            <DisplaySettings />
          </span>
          {onHome && (
            <>
              <span className="hidden sm:inline-flex"><RoleSwitch /></span>
              <span className="sm:hidden"><RoleSwitch size="sm" /></span>
            </>
          )}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-navy transition-colors duration-150 hover:bg-navy/5 lg:hidden"
          >
            {menuOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Mobile navigation" className="border-t border-line bg-white lg:hidden">
          <ul className="mx-auto max-w-6xl space-y-1 px-4 py-3 sm:px-6">
            {navItems.map((item, index) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  ref={index === 0 ? firstLinkRef : undefined}
                  aria-current={isActive(item.to) ? 'page' : undefined}
                  className={`flex min-h-12 items-center rounded-lg px-4 font-semibold ${
                    isActive(item.to) ? 'bg-navy/[0.06]' : 'hover:bg-navy/[0.04]'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 px-4 pt-2 sm:hidden">
              <span className="font-semibold">Text size and contrast</span>
              <DisplaySettings />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="no-print mt-24 bg-[#0B2545] text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <img src="/deaf-verified-logo-on-navy.svg" alt="Deaf-Verified" className="h-10 w-auto" />
          <p className="mt-4 text-white/80">
            A Deaf-led pilot in Nairobi. QR phrase boards with Kenyan Sign Language
            clips, so the first conversation at any counter is easy.
          </p>
        </div>
        <div>
          <h2 className="font-display font-bold">For businesses</h2>
          <ul className="mt-3 space-y-2 text-white/80">
            <li><Link to="/dashboard" className="hover:text-white hover:underline">Create a counter</Link></li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Nairobi pilot')}`} className="hover:text-white hover:underline">
                Request a pilot visit
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="font-display font-bold">For Deaf customers</h2>
          <ul className="mt-3 space-y-2 text-white/80">
            <li><Link to="/directory" className="hover:text-white hover:underline">Find a counter</Link></li>
            <li><Link to="/b/afya-bora-clinic" className="hover:text-white hover:underline">Try an example counter</Link></li>
            <li><a href={`mailto:${CONTACT_EMAIL}`} className="break-all hover:text-white hover:underline">{CONTACT_EMAIL}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-white/70 sm:px-6">
          Directory listings are examples while businesses join the pilot. We don&apos;t
          collect personal data. Not an interpreter: for medical, legal or money matters,
          book a qualified KSL interpreter.
        </p>
      </div>
    </footer>
  );
}
