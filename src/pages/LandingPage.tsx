import { Link } from '@/router';
import { AppShell } from '@/components/AppShell';
import { HeroPreview } from '@/components/HeroPreview';
import { useRole } from '@/lib/role';
import { ArrowRight, Check, Hand, Maximize2, Minus, QrCode } from 'lucide-react';

const DEMO = '/b/afya-bora-clinic';

const heroCopy = {
  business: {
    eyebrow: 'For pharmacies, clinics, shops, cafés and banks',
    title: 'Welcome Deaf customers at your counter from today.',
    body: 'No hardware and no app. Create your counter, print a QR standee in about a minute, and Deaf customers can show your staff what they need in big text and Kenyan Sign Language.',
    primary: { label: 'Create your counter', to: '/dashboard' },
    secondary: { label: 'Try live counter demo', to: DEMO },
  },
  customer: {
    eyebrow: 'For Deaf customers in Nairobi',
    title: 'Say what you need at the counter. No typing, no waiting.',
    body: 'Scan the Deaf-Verified QR code, tap a phrase, and show staff a full-screen card with a Kenyan Sign Language clip. Free, with no app and no sign-in.',
    primary: { label: 'Open phrase board', to: DEMO },
    secondary: { label: 'Find verified counters', to: '/directory' },
  },
};

const steps = [
  { icon: QrCode, title: 'Scan counter QR', body: 'Point any phone camera at the standee on the counter. The phrase board opens in the browser.' },
  { icon: Hand, title: 'Tap KSL phrase', body: 'Each phrase plays its Kenyan Sign Language clip, in English and Kiswahili, with a slow-motion option.' },
  { icon: Maximize2, title: 'Show full-screen card', body: 'One tap fills the screen in huge type for staff, who tap a reply back without typing.' },
];

const worksToday = [
  'Any business can create a counter and print a QR standee that works on any phone',
  '8 everyday phrases with KSL clips, in English and Kiswahili',
  'Full-screen “Show to staff” cards with flip and one-tap staff replies',
  'Lite mode turns video off on slow or expensive data',
];

const notYet = [
  'Directory businesses are examples while the first businesses join',
  'Deaf-led audits and the Deaf-Verified badge start with the Nairobi pilot',
  'Next: business accounts, real scan analytics and messaging between two phones',
];

export function LandingPage() {
  const [role] = useRole();
  const copy = heroCopy[role];

  return (
    <AppShell title="Deaf-Verified — Every counter, ready for every customer">
      <section aria-labelledby="hero-heading" className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <p className="text-sm font-semibold text-teal-dark">{copy.eyebrow}</p>
            <h1
              id="hero-heading"
              aria-live="polite"
              className="mt-4 font-display font-extrabold tracking-[-0.03em]"
              style={{ fontSize: 'clamp(2.3rem, 5vw, 3.7rem)', lineHeight: 1.04 }}
            >
              {copy.title}
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-navy-soft">{copy.body}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to={copy.primary.to} className="btn btn-lg btn-primary">
                {copy.primary.label}
              </Link>
              <Link to={copy.secondary.to} className="btn btn-lg btn-secondary">
                {copy.secondary.label}
              </Link>
            </div>
          </div>

          <HeroPreview />
        </div>
      </section>

      <section id="how" aria-labelledby="how-heading" className="scroll-mt-20 border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 id="how-heading" className="text-3xl font-bold sm:text-4xl">How it works at the counter</h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-start">
            {steps.map((step, i) => (
              <li key={step.title} className="contents">
                <div className="flex gap-4 md:block">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-tint text-teal-dark">
                    <step.icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold md:mt-5">
                      <span className="text-teal-dark">{i + 1}.</span> {step.title}
                    </h3>
                    <p className="mt-2 max-w-[32ch] text-navy-soft">{step.body}</p>
                  </div>
                </div>
                {i < steps.length - 1 && (
                  <ArrowRight aria-hidden="true" className="hidden h-6 w-6 text-navy/25 md:mt-3 md:block" />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="status-heading" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl bg-navy px-6 py-12 text-white sm:px-12">
          <h2 id="status-heading" className="max-w-2xl text-3xl font-bold">
            Started by a Deaf founder in Nairobi, honest about where it is
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <div>
              <h3 className="font-bold text-amber">Working today</h3>
              <ul className="mt-4 space-y-3">
                {worksToday.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-amber" />
                    <span className="text-white/90">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-white/80">Not yet</h3>
              <ul className="mt-4 space-y-3">
                {notYet.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Minus aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-white/50" />
                    <span className="text-white/80">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Link to="/dashboard" className="btn btn-lg bg-amber text-navy hover:bg-amber/90">
              Create your counter
            </Link>
            <a
              href={`mailto:deafverified0@gmail.com?subject=${encodeURIComponent('Join the Nairobi pilot')}`}
              className="btn btn-lg border border-white/30 text-white hover:bg-white/10"
            >
              Request a pilot visit
            </a>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
