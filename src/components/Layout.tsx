import { useEffect, useRef, useState } from 'react';
import { Link, usePath } from '@/router';
import { useRole, type Role } from '@/lib/role';
import { Menu, X } from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
}

const roleNavItems: Record<Role, NavItem[]> = {
  customer: [
    { to: '/directory', label: 'Find a counter' },
    { to: '/#how', label: 'How it works' },
    { to: '/start', label: 'For businesses' },
  ],
  business: [
    { to: '/start', label: 'Create a counter' },
    { to: '/dashboard', label: 'Example dashboard' },
    { to: '/directory', label: 'Find a counter' },
  ],
};

const ROLE_LABELS: Record<Role, string> = {
  customer: 'Customer',
  business: 'Business',
};

export function Header() {
  const path = usePath();
  const [role, setRoleState] = useRole();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const onBusinessPage = path.startsWith('/b/');

  useEffect(() => {
    setMenuOpen(false);
  }, [path, role]);

  useEffect(() => {
    if (!menuOpen || onBusinessPage) return;
    firstLinkRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen, onBusinessPage]);

  const isActive = (to: string) => {
    if (to.startsWith('/#')) return false;
    return path === to || path.startsWith(to + '/');
  };

  if (onBusinessPage) {
    return (
      <header className="no-print sticky top-0 z-40 border-b-2 border-navy/10 bg-cream">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center rounded-xl font-bold text-navy"
            ariaLabel="Deaf-Verified home"
          >
            <img
              src="/deaf-verified-logo.svg"
              alt="Deaf-Verified"
              className="h-12 w-auto"
            />
          </Link>
          <Link
            to="/directory"
            className="inline-flex min-h-12 items-center rounded-xl px-3 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
          >
            Find other counters
          </Link>
        </div>
      </header>
    );
  }

  const items = roleNavItems[role];

  const navLink = (item: NavItem, mobile: boolean) => (
    <Link
      key={item.to}
      to={item.to}
      className={
        mobile
          ? `flex min-h-12 items-center rounded-xl px-3 font-bold transition-colors duration-150 ${
              isActive(item.to)
                ? 'bg-navy text-white'
                : 'text-navy hover:bg-teal-tint'
            }`
          : `inline-flex min-h-12 items-center rounded-xl px-3 font-bold transition-colors duration-150 ${
              isActive(item.to)
                ? 'bg-navy text-white'
                : 'text-navy hover:bg-teal-tint'
            }`
      }
      ariaLabel={isActive(item.to) ? `${item.label} (current page)` : item.label}
    >
      {item.label}
    </Link>
  );

  return (
    <header className="no-print sticky top-0 z-40 border-b-2 border-navy/10 bg-cream">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center rounded-xl font-bold text-navy"
          ariaLabel="Deaf-Verified home"
        >
          <img
            src="/deaf-verified-logo.svg"
            alt="Deaf-Verified"
            className="h-12 w-auto"
          />
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 min-[900px]:flex"
        >
          {items.map((item) => navLink(item, false))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setRoleState(role === 'business' ? 'customer' : 'business')}
            className="hidden min-h-12 items-center rounded-xl px-3 font-bold text-teal transition-colors duration-150 hover:bg-teal-tint min-[900px]:inline-flex"
          >
            Viewing as {ROLE_LABELS[role]} · Switch
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-navy px-4 font-bold text-white transition-colors duration-150 hover:bg-navy-soft min-[900px]:hidden"
          >
            {menuOpen ? (
              <X aria-hidden="true" className="h-6 w-6" />
            ) : (
              <Menu aria-hidden="true" className="h-6 w-6" />
            )}
            Menu
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t-2 border-navy/10 bg-cream min-[900px]:hidden"
        >
          <nav aria-label="Mobile navigation">
            <ul className="mx-auto max-w-6xl space-y-1 px-4 pb-4 pt-2 sm:px-6">
              {items.map((item, index) => (
                <li key={item.to}>
                  <span
                    ref={index === 0 ? firstLinkRef as never : undefined}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block h-0"
                  />
                  {navLink(item, true)}
                </li>
              ))}
            </ul>
          </nav>
          <div className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setRoleState(role === 'business' ? 'customer' : 'business');
              }}
              className="flex min-h-12 w-full items-center rounded-xl px-3 font-bold text-teal transition-colors duration-150 hover:bg-teal-tint"
            >
              Viewing as {ROLE_LABELS[role]} · Switch
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="no-print mt-16 border-t-2 border-navy/10 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <img
              src="/deaf-verified-logo.svg"
              alt="Deaf-Verified"
              className="h-10 w-auto"
            />
            <p className="mt-2">
              Every counter, ready for every customer. Kenyan Sign Language
              phrase videos at the counter.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-navy/10 pt-6">
          <p className="text-sm text-navy-soft">
            Pilot with sample data. We don&apos;t collect personal data. Not an
            interpreter: for medical, legal or money matters, book a qualified
            KSL interpreter.
          </p>
        </div>
      </div>
    </footer>
  );
}
