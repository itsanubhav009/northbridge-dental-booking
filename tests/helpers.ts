import { expect, type Page } from "@playwright/test"

export const patient = {
  firstName: "Robin",
  lastName: "Testwell",
  email: "robin.testwell@example.com",
  phone: "07700 900123",
}

/** From the treatment step to the confirmation page. */
export async function completeBooking(page: Page, treatment = "hygiene-clean", clinician = "any") {
  await page.getByTestId(`treatment-${treatment}`).click()
  await page.getByTestId(`clinician-${clinician}`).click()
  const slot = page.locator('[data-testid^="slot-"][data-taken="false"]').first()
  await expect(slot).toBeVisible()
  await slot.click()
  await page.getByTestId("continue").click()
  await page.getByLabel("First name").fill(patient.firstName)
  await page.getByLabel("Last name").fill(patient.lastName)
  await page.getByLabel("Email address").fill(patient.email)
  await page.getByLabel("Mobile").fill(patient.phone)
  await page.getByTestId("confirm").click()
  await expect(page.getByTestId("confirmation-title")).toContainText(`You’re booked, ${patient.firstName}`)
}
