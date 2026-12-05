import { expect, test } from "@playwright/test"
import { completeBooking, patient } from "./helpers"

test("home page renders with honest footer and noindex", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Book your dentist in")
  await expect(page.getByText("Northbridge is a Boolean Works product")).toBeVisible()
  await expect(page.getByText("Business details shown are sample content.")).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/)
  await expect(page.getByText("Next new-patient exam")).toBeVisible()
})

test("treatment and prices pages load", async ({ page }) => {
  await page.goto("/treatments/white-filling")
  await expect(page.getByRole("heading", { level: 1, name: "White filling" })).toBeVisible()
  await expect(page.getByText("What to expect")).toBeVisible()
  await page.goto("/prices")
  await expect(page.getByRole("heading", { name: "Every price, before you book" })).toBeVisible()
  await expect(page.getByText("Porcelain crown")).toBeVisible()
})

test("book, see it in admin, reschedule, then cancel", async ({ page }) => {
  await page.goto("/book")
  await completeBooking(page)
  const confirmationUrl = page.url()
  await expect(page.getByTestId("reminder-preview")).toContainText(`Hi ${patient.firstName}`)

  // The booking shows up in the clinic admin straight away.
  await page.goto("/admin/bookings")
  await page.getByLabel("Search bookings").fill(patient.lastName)
  await expect(page.getByTestId("booking-row")).toHaveCount(1)
  await expect(page.getByTestId("booking-row")).toContainText(`${patient.firstName} ${patient.lastName}`)

  // Back to the confirmation, then manage.
  await page.goto(confirmationUrl)
  await page.getByTestId("manage-link").click()
  await page.getByTestId("reschedule").click()
  await page.locator('[data-testid^="day-"]:not([disabled])').last().click()
  await page.locator('[data-testid^="slot-"][data-taken="false"]').first().click()
  await page.getByTestId("confirm-reschedule").click()
  await expect(page.getByText("Appointment moved")).toBeVisible()

  await page.getByTestId("cancel").click()
  await page.getByTestId("confirm-cancel").click()
  await expect(page.getByTestId("cancelled-title")).toBeVisible()
})

test("a slot booked in another tab fades out live", async ({ context }) => {
  const a = await context.newPage()
  await a.goto("/book?treatment=hygiene-clean")
  await a.getByTestId("clinician-pn").click()
  const first = a.locator('[data-testid^="slot-"][data-taken="false"]').first()
  const testId = await first.getAttribute("data-testid")
  expect(testId).toBeTruthy()
  const activeDay = await a.locator('[data-testid^="day-"][aria-pressed="true"]').getAttribute("data-testid")

  const b = await context.newPage()
  await b.goto("/book?treatment=hygiene-clean")
  await b.getByTestId("clinician-pn").click()
  await b.getByTestId(activeDay!).click()
  await b.getByTestId(testId!).click()
  await b.getByTestId("continue").click()
  await b.getByLabel("First name").fill("Other")
  await b.getByLabel("Last name").fill("Patient")
  await b.getByLabel("Email address").fill("other.patient@example.com")
  await b.getByLabel("Mobile").fill("07700 900456")
  await b.getByTestId("confirm").click()
  await expect(b.getByTestId("confirmation-title")).toBeVisible()

  await expect(a.getByTestId(testId!)).toHaveAttribute("data-taken", "true")
  await expect(a.getByTestId(testId!)).toBeDisabled()
})

test("admin calendar, availability and reminder editors work", async ({ page }) => {
  await page.goto("/admin")
  await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible()
  await page.getByRole("radio", { name: "Week" }).click()
  await expect(page.getByText(/Week of/)).toBeVisible()

  await page.goto("/admin/availability")
  await expect(page.getByTestId("availability-preview")).toBeVisible()
  await page.getByRole("radio", { name: "0 min", exact: true }).click()
  await page.getByTestId("save-availability").click()
  await expect(page.getByText("Availability saved")).toBeVisible()

  await page.goto("/admin/reminders")
  const area = page.getByLabel("WhatsApp message template")
  await area.fill("Hello {first_name}, see you at {time}.")
  await expect(page.getByTestId("template-preview")).toContainText("Hello ")
  await page.getByTestId("save-templates").click()
  await expect(page.getByText("Templates saved")).toBeVisible()
})

test("booking API answers in demo mode without keys", async ({ request }) => {
  const res = await request.post("/api/bookings", {
    data: {
      booking: {
        ref: "NB-TEST1", token: "t", id: "x", treatmentSlug: "hygiene-clean", clinicianId: "pn",
        date: "2030-01-07", start: "09:00", end: "09:30", firstName: "A", lastName: "B",
        email: "a.b@example.com", phone: "07700 900111", newPatient: false, notes: "", reminder: "sms",
        status: "confirmed", source: "online", createdAt: new Date().toISOString(),
      },
    },
  })
  expect(res.ok()).toBeTruthy()
  const json = await res.json()
  expect(["demo", "sent"]).toContain(json.calendar.status)
  expect(["demo", "sent"]).toContain(json.email.status)
})
