# Northbridge

**A dental clinic booking website: patients pick a treatment, a clinician and a live time slot and are booked in about a minute, with SMS or WhatsApp reminders.**

**Live:** https://northbridge-dental-booking.vercel.app · **Admin:** https://northbridge-dental-booking.vercel.app/admin

![Northbridge: dental booking website](screenshots/cover.png)

## What it does

- **4-step booking in about a minute:** treatment → clinician (initials only) → date and time → details. On phones it opens as a bottom sheet with a sticky progress bar and a sticky price/continue bar.
- **Real slots from real rules:** opening hours, breaks, slot length, buffers, minimum notice, booking window and who works which day. The slot engine is a set of pure functions.
- **Live availability:** taken slots fade out while the patient is looking, synced across tabs. Before saving, the exact slot is checked again, so two patients can't book the same time.
- **Confirmation that does the follow-up:** add to Apple, Google or Outlook calendars (.ics plus deep links), a personal manage link, and a preview of the SMS or WhatsApp reminder built from the clinic's own template.
- **Self-service changes:** patients reschedule or cancel from the link, with the 24-hour policy shown when it applies.
- **Clinic admin:** a day and week calendar per clinician, a bookings list (search, filters, CSV export), an availability rules editor with a live preview, and a reminder template editor with SMS segment counting.
- **Real integrations behind adapters:** Cal.com or Google Calendar, Twilio SMS/WhatsApp (including scheduled 24h and 2h reminders) and Resend email. Each switches on only when its env vars are set.
- **Zero-setup demo:** seeded, realistic bookings. Anything a visitor books shows up in `/admin` straight away, stored in their own browser.

## Screens

| | |
|---|---|
| ![Slot picker](screenshots/desktop-slot-picker.png) | ![Admin calendar](screenshots/desktop-admin-calendar.png) |
| ![Confirmation](screenshots/desktop-confirmation.png) | ![Availability rules](screenshots/desktop-admin-availability.png) |

| Mobile: treatment | Mobile: live slots | Mobile: booked |
|---|---|---|
| ![Mobile treatment picker](screenshots/mobile-treatment-picker.png) | ![Mobile slot picker](screenshots/mobile-slot-picker.png) | ![Mobile confirmation](screenshots/mobile-confirmation.png) |

A 27-second walkthrough of the mobile flow is in [`screenshots/walkthrough.webm`](screenshots/walkthrough.webm) ([MP4](screenshots/walkthrough.mp4)).

## Stack

- **Framework:** Next.js 16 (App Router, Cache Components, Partial Prefetching), React 19, TypeScript (strict)
- **UI:** Tailwind CSS v4, shadcn/ui on Radix, Vaul (bottom sheet), Sonner (toasts), react-day-picker, Motion, lucide-react
- **Type:** Plus Jakarta Sans via `next/font`, images via `next/image`
- **Integrations:** Cal.com v2 API, Google Calendar API (service account, no SDK), Twilio Messaging, Resend
- **Tests and tooling:** Playwright (smoke tests and screenshots), ESLint, Vercel

## Architecture

The public site and admin are static, prerendered React Server Components. Interactive parts (the booking flow, the slot picker and the admin) are client islands. They read from a small store built on `useSyncExternalStore`, which persists to `localStorage` in demo mode and syncs across tabs with `BroadcastChannel`. Slot generation is a set of pure functions over the availability rules and existing bookings (`src/lib/availability.ts`). The same functions run the patient picker, the race-condition check at confirm and the admin rules preview. After a booking is saved, the browser posts it to `/api/bookings`. That route fans out to whichever adapters are configured (calendar, SMS/WhatsApp, email) and returns a per-integration status. With no env vars set, every adapter answers in demo mode, so the live link never breaks.

```mermaid
flowchart LR
  P[Patient] -->|book / reschedule / cancel| UI[Booking flow<br/>Vaul sheet or page]
  UI --> Engine[Slot engine<br/>pure functions]
  UI <--> Store[(Store<br/>localStorage + BroadcastChannel)]
  Admin[Clinic admin<br/>calendar · rules · templates] <--> Store
  Engine --> Store
  UI -->|POST /api/bookings| API[Route handler]
  API --> Cal{Calendar adapter}
  API --> Msg{Reminder adapter}
  API --> Mail{Email adapter}
  Cal -->|CALCOM_*| CalCom[Cal.com]
  Cal -->|GOOGLE_*| GCal[Google Calendar]
  Msg -->|TWILIO_*| Twilio[Twilio SMS / WhatsApp]
  Mail -->|RESEND_*| Resend[Resend]
  Cal & Msg & Mail -->|no keys| Demo[Demo mode]
```

## Run it

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Production build, tests and screenshots:

```bash
pnpm lint && pnpm typecheck && pnpm build
pnpm start --port 3100 &
pnpm test:e2e                                                        # against localhost:3100
BASE_URL=https://northbridge-dental-booking.vercel.app pnpm test:e2e  # against production
BASE_URL=https://northbridge-dental-booking.vercel.app pnpm shots     # screenshots, video, cover images
```

## Environment variables

Nothing is required. Copy `.env.example` to `.env.local` and fill in only the integrations you want.

| Variable | Turns on |
|---|---|
| `CALCOM_API_KEY`, `CALCOM_EVENT_TYPE_ID` | Creates each booking in Cal.com |
| `GOOGLE_CALENDAR_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` | Adds each booking to a Google Calendar (used if Cal.com isn't set) |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_SMS_FROM` | Sends the SMS confirmation |
| `TWILIO_WHATSAPP_FROM` | Sends the confirmation by WhatsApp to patients who choose it |
| `TWILIO_MESSAGING_SERVICE_SID` | Schedules the 24-hour and 2-hour reminders |
| `RESEND_API_KEY`, `RESEND_FROM` | Sends the email confirmation |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata and links |

`/admin/reminders` shows which integrations are live. Secrets are only read on the server.

## Lighthouse

Mobile, measured on the live site with Lighthouse 13.7.

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` home | 100 | 100 | 100 | 100 |
| `/book` booking flow | 100 | 100 | 100 | 100 |
| `/treatments/hygiene-clean` | 100 | 100 | 100 | 100 |
| `/prices` | 100 | 100 | 100 | 100 |
| `/admin` calendar | 100 | 100 | 100 | 100 |

Home: LCP 1.7 s, TBT 20 ms, CLS 0. Measured 5 December 2026. `/book` scored 99–100 across repeat runs.

SEO note: this is a sample business, so every page carries `noindex` for all search engines and it can never rank as a real clinic. Only the Internet Archive's crawler is allowed (`archive.org_bot`), which is why Lighthouse's crawlability check passes.

## Image credits

- Hero: treatment room by [Cedric Fauntleroy](https://www.pexels.com/@cedric-fauntleroy/) on Pexels ([photo](https://www.pexels.com/photo/back-view-of-a-dental-chair-in-a-clinic-4269276/)), Pexels licence.
- Visit section: treatment room by [Pavel Danilyuk](https://www.pexels.com/@pavel-danilyuk/) on Pexels ([photo](https://www.pexels.com/photo/a-dental-equipment-in-the-clinic-6812453/)), Pexels licence.
- Map, logo and icons: drawn for this project (icons from lucide).

Northbridge Dental, its clinicians, prices and contact details are sample content. Phone numbers use Ofcom's reserved drama range and emails use `example.com`.

---

Built by Boolean Works — [booleanworks.com](https://booleanworks.com) — available for projects like this.
