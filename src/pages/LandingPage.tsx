import { Link } from '@/router';
import { AppShell } from '@/components/AppShell';
import { SigningWindow } from '@/components/SigningWindow';
import { getBusinesses } from '@/lib/storage';
import { Check, Minus } from 'lucide-react';

const steps = [
  {
    title: 'Scan the code',
    body: 'The customer points their phone camera at the card on the counter. The phrase board opens in the browser. No app, no sign-in.',
  },
  {
    title: 'Tap a phrase',
    body: 'Each phrase opens in big text, in English and Kiswahili, with a Kenyan Sign Language clip staff can watch too.',
  },
  {
    title: 'Write back',
    body: 'Staff reply on the same screen in large type, and the phone passes back and forth until the job is done.',
  },
];

const worksToday = [
  'Any business can create a counter and print a QR code that works on any phone',
  '8 everyday phrases with KSL clips, in English and Kiswahili',
  'Lite mode turns video off on slow or expensive data',
  'Counter mode: customer and staff write to each other on one screen',
  'Printable counter cards and phrase cards',
];

const notYet = [
  'The directory businesses are examples, not real listings',
  'Deaf-led audits and the Deaf-Verified badge start with the Nairobi pilot',
  'Next: business accounts, a live directory and messaging between two phones',
];

export function LandingPage() {
  const firstBusiness = getBusinesses()[0];

  return (
    <AppShell title="Deaf-Verified — Every counter, ready for every customer">
      <section aria-labelledby="hero-heading" className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
        <div className="grid items-center gap-12 min-[960px]:grid-cols-[1fr_1.05fr]">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-bold text-teal">
              <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-amber"></span>
              Deaf-led pilot in Nairobi
            </p>
            <h1
              id="hero-heading"
              className="mt-4 font-bold tracking-[-0.02em]"
              style={{ fontSize: 'clamp(2.4rem, 5.2vw, 3.9rem)', lineHeight: 1.04 }}
            >
              Every counter, ready for every customer.
            </h1>
            <p className="mt-6 max-w-[34rem] text-xl leading-relaxed text-navy-soft">
              Deaf customers scan a QR code at the counter and show staff what they
              need, in big text and Kenyan Sign Language. Businesses set it up free
              in two minutes.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/start"
                className="inline-flex min-h-14 items-center justify-center whitespace-nowrap rounded-full bg-teal px-7 text-lg font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
              >
                Create your counter
              </Link>
              <Link
                to={firstBusiness ? `/b/${firstBusiness.slug}` : '/directory'}
                className="inline-flex min-h-14 items-center justify-center whitespace-nowrap rounded-full px-7 text-lg font-bold text-navy ring-[1.5px] ring-navy/20 transition-colors duration-150 hover:bg-white hover:ring-navy/40"
              >
                Try an example counter
              </Link>
            </div>
          </div>

          <SigningWindow />
        </div>
      </section>

      <section id="how" aria-labelledby="how-heading" className="scroll-mt-20 border-y border-navy/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 id="how-heading" className="text-3xl font-bold tracking-[-0.01em] sm:text-4xl">
            How a counter conversation works
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step, i) => (
              <li key={step.title} className="relative md:pr-6">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-amber text-xl font-bold text-navy"
                >
                  {i + 1}
                </span>
                {i < steps.length - 1 && (
                  <span aria-hidden="true" className="absolute left-14 right-0 top-6 hidden border-t-2 border-dashed border-navy/15 md:block"></span>
                )}
                <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 max-w-[30ch] text-navy-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="audience-heading" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 id="audience-heading" className="sr-only">Who it is for</h2>
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <h3 className="text-2xl font-bold">For pharmacies, clinics, salons, banks and shops</h3>
            <p className="mt-3 max-w-prose text-navy-soft">
              Pick your services and phrases, print the counter card, and your staff
              can serve Deaf customers without guessing or shouting. Join the pilot
              and Deaf reviewers will visit to check the experience.
            </p>
            <Link to="/start" className="mt-5 inline-flex min-h-11 items-center font-bold text-teal underline decoration-2 underline-offset-4 hover:text-teal-dark">
              Create your counter
            </Link>
          </div>
          <div>
            <h3 className="text-2xl font-bold">For Deaf customers</h3>
            <p className="mt-3 max-w-prose text-navy-soft">
              Look for the Deaf-Verified card at the counter. Scan it and say what you
              need without bringing a hearing relative along to speak for you.
            </p>
            <Link to="/directory" className="mt-5 inline-flex min-h-11 items-center font-bold text-teal underline decoration-2 underline-offset-4 hover:text-teal-dark">
              Find a counter
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="status-heading" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-[28px] bg-navy px-6 py-12 text-white sm:px-12">
          <h2 id="status-heading" className="max-w-2xl text-3xl font-bold tracking-[-0.01em]">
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
              <h3 className="font-bold text-white/70">Not yet</h3>
              <ul className="mt-4 space-y-3">
                {notYet.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Minus aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-white/50" />
                    <span className="text-white/75">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/start"
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-amber px-7 text-lg font-bold text-navy transition-colors duration-150 hover:bg-amber-tint"
            >
              Create your counter
            </Link>
            <a
              href={`mailto:deafverified0@gmail.com?subject=${encodeURIComponent('Join the Nairobi pilot')}`}
              className="inline-flex min-h-14 items-center justify-center rounded-full px-7 text-lg font-bold text-white ring-[1.5px] ring-white/40 transition-colors duration-150 hover:bg-white/10"
            >
              Request a pilot visit
            </a>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
