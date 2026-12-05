import { connection } from "next/server"

/** Which real integrations are switched on. Never returns secret values. */
export async function GET() {
  await connection()
  const env = process.env
  return Response.json({
    calendar: env.CALCOM_API_KEY && env.CALCOM_EVENT_TYPE_ID
      ? "Cal.com"
      : env.GOOGLE_CALENDAR_ID && env.GOOGLE_SERVICE_ACCOUNT_EMAIL && env.GOOGLE_PRIVATE_KEY
        ? "Google Calendar"
        : null,
    sms: env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_SMS_FROM ? "Twilio SMS" : null,
    whatsapp: env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_WHATSAPP_FROM ? "Twilio WhatsApp" : null,
    scheduling: env.TWILIO_MESSAGING_SERVICE_SID ? "Twilio Messaging Service" : null,
    email: env.RESEND_API_KEY && env.RESEND_FROM ? "Resend" : null,
  })
}
