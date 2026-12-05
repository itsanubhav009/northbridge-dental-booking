import type { Booking } from "@/lib/types"

export type IntegrationResult =
  | { status: "demo"; detail: string }
  | { status: "sent"; detail: string; id?: string }
  | { status: "error"; detail: string }

export interface CalendarAdapter {
  readonly name: string
  createEvent(b: Booking, origin: string): Promise<IntegrationResult>
}

export interface ReminderAdapter {
  readonly name: string
  sendConfirmation(b: Booking, text: string): Promise<IntegrationResult>
  /** Schedules the 24h / 2h reminders when the provider supports scheduling. */
  scheduleReminders(b: Booking, text: string, when: Date[]): Promise<IntegrationResult>
}

export interface EmailAdapter {
  readonly name: string
  send(to: string, subject: string, text: string, scheduledAt?: Date): Promise<IntegrationResult>
}
