/**
 * Screenshots, cover images and the walkthrough video.
 *   BASE_URL=https://northbridge-dental-booking.vercel.app pnpm shots
 * Defaults to http://localhost:3100 (pnpm build && pnpm start --port 3100).
 */
import { chromium, type Browser, type Page } from "@playwright/test"
import { mkdir, readdir, rename, rm, copyFile } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { execFileSync } from "node:child_process"

const BASE = process.env.BASE_URL ?? "http://localhost:3100"
const ROOT = process.cwd()
const OUT = path.join(ROOT, "screenshots")
const UPWORK = path.join(ROOT, "upwork")

const HIDE = `
  [data-sonner-toaster], nextjs-portal, [data-nextjs-toast], #__next-build-watcher { display: none !important; }
  *, *::before, *::after { caret-color: transparent !important; }
`

/** page.goto with retries: the live site is fine, but a slow connection shouldn't abort a run. */
async function go(page: Page, url: string) {
  for (let attempt = 1; ; attempt++) {
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 })
      return
    } catch (e) {
      if (attempt >= 3) throw e
      console.log(`  … retrying ${url}`)
    }
  }
}

async function prep(page: Page, opts: { scroll?: boolean } = {}) {
  await page.waitForLoadState("networkidle", { timeout: 60_000 }).catch(() => {})
  await page.addStyleTag({ content: HIDE })
  await page.evaluate(() => document.fonts.ready)
  if (opts.scroll !== false) {
    // Load lazy images, then return to the top.
    await page.evaluate(async () => {
      const step = window.innerHeight
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 120))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForLoadState("networkidle")
  }
  await page.waitForTimeout(500)
}

async function shot(page: Page, name: string, fullPage = false) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage })
  console.log("  ✓", name)
}

const patient = { first: "Sophie", last: "Clarke", email: "sophie.clarke@example.com", phone: "07700 900321" }

async function fillDetails(page: Page) {
  await page.getByLabel("First name").fill(patient.first)
  await page.getByLabel("Last name").fill(patient.last)
  await page.getByLabel("Email address").fill(patient.email)
  await page.getByLabel("Mobile").fill(patient.phone)
}

async function pickBusyDay(page: Page) {
  // Prefer a day with a good mix of free and taken times (closest to 12 free).
  const days = page.locator('[data-testid^="day-"]:not([disabled])')
  await days.first().waitFor()
  const labels = await days.evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? ""))
  const frees = labels.map((l) => Number(l.match(/(\d+) times? free/)?.[1] ?? 0))
  let best = frees.indexOf(Math.max(...frees))
  let bestScore = Infinity
  frees.forEach((f, i) => {
    if (f < 6) return
    const score = Math.abs(f - 12)
    if (score < bestScore) {
      bestScore = score
      best = i
    }
  })
  await days.nth(best).click()
}

async function scrollToFlow(page: Page) {
  await page.evaluate(() => {
    const el = document.getElementById("booking-flow")
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 150)
  })
  await page.waitForTimeout(500)
}

async function desktop(browser: Browser) {
  console.log("desktop")
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" })
  const page = await ctx.newPage()

  await go(page, BASE + "/")
  await prep(page)
  await shot(page, "desktop-home")
  await shot(page, "desktop-home-full", true)

  await go(page, BASE + "/treatments/hygiene-clean")
  await prep(page)
  await shot(page, "desktop-treatment-detail")

  await go(page, BASE + "/prices")
  await prep(page)
  await shot(page, "desktop-prices")

  await go(page, BASE + "/book")
  await prep(page, { scroll: false })
  await scrollToFlow(page)
  await shot(page, "desktop-treatment-picker")

  await page.getByTestId("treatment-hygiene-clean").click()
  await page.getByTestId("clinician-any").click()
  await pickBusyDay(page)
  await page.locator('[data-testid^="slot-"][data-taken="false"]').nth(2).click()
  await scrollToFlow(page)
  await shot(page, "desktop-slot-picker")
  // Detail crop for Dribbble: the booking card alone, in a viewport tall enough to hold all of it.
  await page.setViewportSize({ width: 1440, height: 1500 })
  await page.waitForTimeout(400)
  await page.locator("#booking-flow > div").first().screenshot({ path: path.join(OUT, "detail-slot-picker.png") })
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.getByTestId("continue").click()
  await fillDetails(page)
  await page.getByTestId("confirm").click()
  await page.getByTestId("confirmation-title").waitFor()
  await prep(page, { scroll: false })
  await page.waitForTimeout(800)
  await shot(page, "desktop-confirmation")
  const confirmUrl = page.url()

  await page.getByTestId("manage-link").click()
  await page.getByTestId("reschedule").waitFor()
  await prep(page, { scroll: false })
  await shot(page, "desktop-manage")

  await go(page, BASE + "/admin")
  await prep(page, { scroll: false })
  await shot(page, "desktop-admin-calendar")
  await page.getByRole("radio", { name: "Week" }).click()
  await page.waitForTimeout(400)
  await shot(page, "desktop-admin-week")

  await go(page, BASE + "/admin/bookings")
  await prep(page, { scroll: false })
  await shot(page, "desktop-admin-bookings")

  await go(page, BASE + "/admin/availability")
  await prep(page, { scroll: false })
  await shot(page, "desktop-admin-availability")

  await go(page, BASE + "/admin/reminders")
  await prep(page, { scroll: false })
  await shot(page, "desktop-admin-reminders")

  await ctx.close()
  return confirmUrl
}

async function mobile(browser: Browser) {
  console.log("mobile")
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  })
  const page = await ctx.newPage()

  await go(page, BASE + "/")
  await prep(page)
  await shot(page, "mobile-home")

  await go(page, BASE + "/treatments/hygiene-clean")
  await prep(page)
  await shot(page, "mobile-treatment-detail")

  await go(page, BASE + "/")
  await prep(page, { scroll: false })
  await page.getByRole("link", { name: "Book in 60 seconds" }).first().click()
  await page.getByTestId("booking-sheet").waitFor()
  await page.waitForTimeout(900)
  await shot(page, "mobile-treatment-picker")

  await page.getByTestId("treatment-hygiene-clean").click()
  await page.getByTestId("clinician-any").click()
  await pickBusyDay(page)
  await page.locator('[data-testid^="slot-"][data-taken="false"]').nth(2).click()
  await page.waitForTimeout(500)
  await shot(page, "mobile-slot-picker")

  await page.getByTestId("continue").click()
  await fillDetails(page)
  await page.waitForTimeout(300)
  await shot(page, "mobile-details")
  await page.getByTestId("confirm").click()
  await page.getByTestId("confirmation-title").waitFor()
  await prep(page, { scroll: false })
  await page.waitForTimeout(800)
  await shot(page, "mobile-confirmation")
  await page.getByTestId("reminder-preview").scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await shot(page, "mobile-reminder")

  await go(page, BASE + "/admin")
  await prep(page, { scroll: false })
  await shot(page, "mobile-admin-calendar")

  await ctx.close()
}

async function video(browser: Browser) {
  console.log("video")
  const dir = path.join(OUT, "_video")
  await rm(dir, { recursive: true, force: true })
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    recordVideo: { dir, size: { width: 780, height: 1688 } },
  })
  const page = await ctx.newPage()
  const pause = (ms: number) => page.waitForTimeout(ms)
  await go(page, BASE + "/?live=on")
  await page.addStyleTag({ content: HIDE })
  await pause(1800)
  await page.mouse.wheel(0, 500)
  await pause(1200)
  await page.mouse.wheel(0, -500)
  await pause(600)
  await page.getByRole("link", { name: "Book in 60 seconds" }).first().click()
  await page.getByTestId("booking-sheet").waitFor()
  await pause(1400)
  await page.getByTestId("treatment-hygiene-clean").click()
  await pause(1400)
  await page.getByTestId("clinician-any").click()
  await pause(1200)
  await pickBusyDay(page)
  // Wait long enough to see a slot fade out live.
  await pause(7500)
  await page.locator('[data-testid^="slot-"][data-taken="false"]').nth(2).click()
  await pause(900)
  await page.getByTestId("continue").click()
  await pause(700)
  for (const [label, value] of [["First name", patient.first], ["Last name", patient.last], ["Email address", patient.email], ["Mobile", patient.phone]] as const) {
    await page.getByLabel(label).pressSequentially(value, { delay: 25 })
  }
  await pause(500)
  await page.getByTestId("confirm").click()
  await page.getByTestId("confirmation-title").waitFor()
  await pause(2200)
  await page.mouse.wheel(0, 600)
  await pause(1600)
  await page.mouse.wheel(0, 600)
  await pause(1800)
  await ctx.close()
  const file = (await readdir(dir)).find((f) => f.endsWith(".webm"))
  if (file) await rename(path.join(dir, file), path.join(OUT, "walkthrough.webm"))
  await rm(dir, { recursive: true, force: true })
  console.log("  ✓ walkthrough.webm")
  // MP4 copy for Fiverr, Instagram and LinkedIn, which don't accept WebM.
  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(OUT, "walkthrough.webm"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", path.join(OUT, "walkthrough.mp4")])
    console.log("  ✓ walkthrough.mp4")
  } catch {
    console.log("  - ffmpeg not found, skipped walkthrough.mp4")
  }
}

async function compose(browser: Browser) {
  console.log("compose")
  const html = pathToFileURL(path.join(ROOT, "scripts", "cover.html")).href
  const jobs: { mode: string; out: string; w: number; h: number; q?: Record<string, string> }[] = [
    { mode: "cover", out: path.join(OUT, "cover.png"), w: 1600, h: 1200 },
    { mode: "fiverr", out: path.join(OUT, "fiverr.png"), w: 1280, h: 769 },
    { mode: "dribbble", out: path.join(OUT, "dribbble.png"), w: 1600, h: 1200 },
    { mode: "og", out: path.join(ROOT, "public", "og.png"), w: 1200, h: 630 },
    { mode: "frame", out: path.join(UPWORK, "02-live-booking.png"), w: 1600, h: 1200, q: { shot: "desktop-slot-picker", kind: "desktop", title: "Live slot picker", sub: "Real times from the clinic's rules. Taken slots fade out as they go." } },
    { mode: "phones", out: path.join(UPWORK, "03-mobile-flow.png"), w: 1600, h: 1200, q: { shots: "mobile-treatment-picker,mobile-slot-picker,mobile-confirmation", title: "Books in a bottom sheet on mobile", sub: "Treatment, clinician, time, details. A sticky progress bar the whole way." } },
    { mode: "frame", out: path.join(UPWORK, "04-confirmation.png"), w: 1600, h: 1200, q: { shot: "desktop-confirmation", kind: "desktop", title: "Confirmation and reminders", sub: "Add to calendar, manage link, and a preview of the WhatsApp or SMS reminder." } },
    { mode: "frame", out: path.join(UPWORK, "05-admin-calendar.png"), w: 1600, h: 1200, q: { shot: "desktop-admin-calendar", kind: "desktop", title: "Clinic admin calendar", sub: "Day and week views per clinician. New online bookings appear instantly." } },
    { mode: "frame", out: path.join(UPWORK, "06-availability-rules.png"), w: 1600, h: 1200, q: { shot: "desktop-admin-availability", kind: "desktop", title: "Availability rules editor", sub: "Hours, breaks, slot length, buffers and who works when, with a live preview." } },
  ]
  for (const j of jobs) {
    const ctx = await browser.newContext({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const qs = new URLSearchParams({ mode: j.mode, ...(j.q ?? {}) })
    await page.goto(`${html}?${qs}`)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => [...document.images].every((i) => i.complete))
    await page.waitForTimeout(300)
    await page.screenshot({ path: j.out })
    await ctx.close()
    console.log("  ✓", path.relative(ROOT, j.out))
  }
  await copyFile(path.join(OUT, "cover.png"), path.join(UPWORK, "01-cover.png"))
}

async function main() {
  const only = process.argv[2]
  const browser = await chromium.launch()
  await mkdir(OUT, { recursive: true })
  await mkdir(UPWORK, { recursive: true })
  if (!only || only === "screens") {
    await desktop(browser)
    await mobile(browser)
  }
  if (!only || only === "video") await video(browser)
  if (!only || only === "compose") await compose(browser)
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
