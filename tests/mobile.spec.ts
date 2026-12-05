import { expect, test } from "@playwright/test"
import { completeBooking } from "./helpers"

test("mobile booking opens as a bottom sheet with sticky progress", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: "Book in 60 seconds" }).first().click()
  const sheet = page.getByTestId("booking-sheet")
  await expect(sheet).toBeVisible()
  await expect(sheet.getByRole("progressbar", { name: "Booking progress" })).toBeVisible()
  await completeBooking(page, "new-patient-exam")
})

test("no horizontal scroll at 390px", async ({ page }) => {
  for (const path of ["/", "/treatments", "/prices", "/book", "/admin", "/admin/bookings", "/admin/availability", "/admin/reminders"]) {
    await page.goto(path)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, path).toBeLessThanOrEqual(0)
  }
})
