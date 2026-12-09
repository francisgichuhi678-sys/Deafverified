# Deaf-Verified

**Every counter, ready for every customer.** Live at https://deafverified.tech

Deaf-Verified is a Deaf-led pilot in Nairobi, Kenya. A business creates a counter
and gets a QR code. A Deaf customer scans it with any phone camera and opens a
phrase board with Kenyan Sign Language (KSL) video clips, big-text service tiles,
and a one-screen written conversation with staff. No app and no sign-in.

## What works today

- **Create a counter** (`/start`): name, area, business type, service tiles and
  phrases. Produces a live link, a QR code (PNG download) and a printable counter card.
- **Counter links work on any phone.** The counter's settings are encoded in its
  own link (`/c?d=…`), so there is no server or database to set up and no
  personal data is stored.
- **Phrase board** with 8 everyday phrases in English and Kiswahili, each with a
  KSL clip; **Lite mode** turns video off on slow or metered data.
- **Counter mode**: customer and staff take turns writing on one screen in very large text.
- **Printable phrase cards** for counters without a screen.
- Example directory and dashboard (sample businesses, clearly labelled).

## Not yet

- Directory businesses are examples, not real listings.
- Deaf-led audits and the Deaf-Verified badge start with the Nairobi pilot.
- Next: business accounts, a live directory, more KSL phrases reviewed by Deaf
  signers, messaging between two phones.

## Run it

```bash
npm install
npm run dev        # local development
npm run build      # production build in dist/
```

Built with React, TypeScript, Vite and Tailwind CSS. Every push to `main` is
built and deployed to GitHub Pages by `.github/workflows/deploy.yml`.

## License

The **source code** is released under the [MIT License](LICENSE).

The **Kenyan Sign Language video clips** (`public/signs/`), the **Deaf-Verified
name, logo and badge** (`public/*.svg`, `public/*.png`) and other brand assets
are **not** covered by the MIT License. They are © 2026 Francis Gichuhi, all
rights reserved. Please ask before reusing them: deafverified0@gmail.com.

## Contact

deafverified0@gmail.com
