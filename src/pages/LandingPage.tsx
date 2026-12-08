import { Link, navigate } from '@/router';
import { AppShell } from '@/components/AppShell';
import { getBusinesses } from '@/lib/storage';
import { setRole, type Role } from '@/lib/role';
import { Search, Store, QrCode, Hand, Reply } from 'lucide-react';
import type { ReactNode } from 'react';

const howSteps: { icon: ReactNode; title: string; body: string }[] = [
  {
    icon: <QrCode aria-hidden="true" className="h-8 w-8 text-teal" />,
    title: 'Scan',
    body: 'Scan the counter code with your phone camera to open the phrase board.',
  },
  {
    icon: <Hand aria-hidden="true" className="h-8 w-8 text-teal" />,
    title: 'Tap',
    body: 'Tap what you need. The phrase appears in large text with a pictogram.',
  },
  {
    icon: <Reply aria-hidden="true" className="h-8 w-8 text-teal" />,
    title: 'Reply',
    body: 'Staff reply on the same screen, so the conversation keeps flowing.',
  },
];

const roleCards: {
  role: Role;
  icon: ReactNode;
  title: string;
  body: string;
  button: string;
  to: string;
  primary?: boolean;
}[] = [
  {
    role: 'business',
    icon: <Store aria-hidden="true" className="h-8 w-8 text-teal" />,
    title: 'Business',
    body: 'Set up a QR phrase board for your counter.',
    button: 'Create my counter',
    to: '/start',
    primary: true,
  },
  {
    role: 'customer',
    icon: <Search aria-hidden="true" className="h-8 w-8 text-teal" />,
    title: 'Customer',
    body: 'Find a counter with a KSL phrase board.',
    button: 'Find a counter',
    to: '/directory',
  },
];

function HeroImage() {
  return (
    <img
      src="/images/hero-phones.png"
      width="2000"
      height="1733"
      alt="Two phones showing the Deaf-Verified phrase board and a big-text staff reply, with a QR counter card"
      loading="eager"
      decoding="async"
      {...{ fetchpriority: 'high' }}
      className="mx-auto h-auto w-full max-w-[360px] min-[900px]:max-w-[560px]"
    />
  );
}

export function LandingPage() {
  const firstBusiness = getBusinesses()[0];

  return (
    <AppShell title="Deaf-Verified — Every counter, ready for every customer">
      <section
        aria-labelledby="hero-heading"
        className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14"
      >
        <div className="grid grid-cols-1 items-center gap-10 min-[900px]:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-amber-tint px-4 py-2 text-sm font-bold text-navy">
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 rounded-full bg-amber"
              ></span>
              Pilot in Nairobi
            </p>
            <h1
              id="hero-heading"
              className="mt-6 font-bold"
              style={{
                fontSize: 'clamp(2rem, 4.5vw, 3.25rem)',
                lineHeight: 1.1,
              }}
            >
              Every counter, ready for every customer.
            </h1>
            <p className="mt-5 max-w-prose text-lg">
              A QR phrase board with Kenyan Sign Language clips for business
              counters.
            </p>
            <div className="mt-8 flex flex-col gap-3 min-[900px]:flex-row">
              <Link
                to="/start"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark min-[900px]:w-auto"
              >
                Create your counter
              </Link>
              <Link
                to={firstBusiness ? `/b/${firstBusiness.slug}` : '/directory'}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full border-2 border-navy bg-white px-6 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint min-[900px]:w-auto"
              >
                See a counter in action
              </Link>
              <Link
                to="/directory"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full border-2 border-navy bg-white px-6 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint min-[900px]:w-auto"
              >
                Find a counter
              </Link>
            </div>
            <p className="mt-4 text-sm text-navy-soft">
              Creating a counter works today and is free. The businesses in the
              directory are examples, not real listings.
            </p>
          </div>

          <div className="min-[900px]:order-2">
            <HeroImage />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="iam-heading"
        className="border-y-2 border-navy/10 bg-white py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 id="iam-heading" className="text-3xl font-bold">
            I am a…
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {roleCards.map((card) => (
              <div
                key={card.role}
                className="flex flex-col rounded-2xl border-2 border-navy bg-cream p-6"
              >
                <div>{card.icon}</div>
                <h3 className="mt-4 text-xl font-bold">{card.title}</h3>
                <p className="mt-2 flex-1">{card.body}</p>
                <button
                  type="button"
                  onClick={() => {
                    setRole(card.role);
                    navigate(card.to);
                  }}
                  className={`mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 font-bold transition-colors duration-150 ${
                    card.primary
                      ? 'bg-teal text-white hover:bg-teal-dark'
                      : 'border-2 border-navy bg-white text-navy hover:bg-teal-tint'
                  }`}
                >
                  {card.button}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="how"
        aria-labelledby="how-heading"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
      >
        <h2 id="how-heading" className="text-3xl font-bold">
          How it works
        </h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {howSteps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border-2 border-navy bg-white p-6 transition-colors duration-150 hover:bg-teal-tint"
            >
              <p className="text-sm font-bold text-teal">Step {index + 1}</p>
              <div className="mt-3">{step.icon}</div>
              <h3 className="mt-4 text-xl font-bold">{step.title}</h3>
              <p className="mt-2">{step.body}</p>
            </li>
          ))}
        </ol>

        <section aria-labelledby="about-pilot-heading" className="mt-12">
          <h2 id="about-pilot-heading" className="text-2xl font-bold">
            About this pilot
          </h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border-2 border-navy bg-white p-6">
              <h3 className="text-xl font-bold">Why it exists</h3>
              <p className="mt-3">
                Deaf-Verified is a pilot started by a Deaf founder in Nairobi.
                The idea: make the first conversation at a counter easy, using a
                QR phrase board with Kenyan Sign Language clips.
              </p>
            </div>
            <div className="rounded-2xl border-2 border-navy bg-white p-6">
              <h3 className="text-xl font-bold">What works today</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>
                  Any business can create a counter and get a QR code that opens
                  its phrase board on any customer&apos;s phone, with no app or
                  sign-in
                </li>
                <li>8 everyday phrases with Kenyan Sign Language clips, in
                  English and Kiswahili, plus a Lite mode for slow data</li>
                <li>Counter mode: customer and staff write to each other in big
                  text on one screen</li>
                <li>Printable counter cards and phrase cards</li>
              </ul>
              <h3 className="mt-5 text-xl font-bold">Not yet</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>The directory businesses are examples, not real listings</li>
                <li>No Deaf-led audits have taken place yet; the badge starts with
                  the Nairobi pilot</li>
                <li>Next: business accounts, a live directory, and messaging
                  between two phones</li>
              </ul>
            </div>
          </div>
        </section>
      </section>

      <section
        aria-labelledby="pilot-heading"
        className="mx-auto max-w-6xl px-4 pb-16 sm:px-6"
      >
        <div className="rounded-2xl border-2 border-navy bg-navy p-8 text-white sm:p-12">
          <h2 id="pilot-heading" className="text-3xl font-bold">
            Join the Nairobi pilot
          </h2>
          <p className="mt-3 max-w-prose text-lg">
            We are starting with clinics, pharmacies, salons, bank branches, and
            shops across Nairobi. Create your counter now, then request a
            Deaf-led pilot visit.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/start"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-amber px-6 font-bold text-navy transition-colors duration-150 hover:bg-amber-tint"
            >
              Create your counter
            </Link>
            <Link
              to="/directory"
              className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-white bg-transparent px-6 font-bold text-white transition-colors duration-150 hover:bg-white/10"
            >
              Browse the directory
            </Link>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
