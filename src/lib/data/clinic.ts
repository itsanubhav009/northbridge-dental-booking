/** Sample business details. Fictional clinic; contact details use reserved fictional ranges. */
export const clinic = {
  name: "Northbridge Dental",
  product: "Northbridge",
  area: "Headingley, Leeds",
  city: "Leeds",
  postcodeArea: "LS6",
  phoneDisplay: "07700 900418",
  phoneHref: "tel:+447700900418",
  whatsappDisplay: "07700 900418",
  email: "hello@example.com",
  timezone: "Europe/London",
  parking: "On-street pay-and-display parking on the next road; two step-free bays at the door.",
  transport: "Six minutes from Headingley station. Buses 1 and 6 stop outside.",
} as const

export const policies = [
  {
    title: "Upfront prices",
    body: "The price you see is the price you pay for that appointment. Any extra treatment is quoted in writing first.",
  },
  {
    title: "Free changes up to 24 hours",
    body: "Move or cancel from the link in your confirmation. No call needed, no fee.",
  },
  {
    title: "Reminders your way",
    body: "Pick text, WhatsApp or email. We send one the day before and one two hours before.",
  },
  {
    title: "Early, late and Saturday",
    body: "Appointments from 8:30am, until 6pm Monday to Thursday, and Saturday mornings.",
  },
] as const

export const faqs = [
  {
    q: "Do you take NHS patients?",
    a: "No. Northbridge Dental is a private clinic, so every appointment is paid. Prices are listed on the prices page and confirmed before any treatment starts.",
  },
  {
    q: "How do I pay?",
    a: "Pay by card or phone at the end of your visit. You don't pay anything when you book online.",
  },
  {
    q: "What if I need to cancel?",
    a: "Use the manage link in your confirmation. Changes are free up to 24 hours before. Inside 24 hours we may charge 50% of the appointment fee, because we can rarely refill the time.",
  },
  {
    q: "I'm in pain. Can I be seen today?",
    a: "We keep emergency appointments free every weekday. Book 'Emergency appointment' and pick the first time shown. If you have swelling that affects your breathing or swallowing, call 999 or go to A&E.",
  },
  {
    q: "I'm a nervous patient. What can you do?",
    a: "Tell us in the notes when you book. We'll give you a longer slot, explain every step before we do it, and agree a stop signal with you.",
  },
  {
    q: "Can I book for my child?",
    a: "Yes. Book a children's check-up in the child's name and add your own mobile for reminders. A parent or guardian must come along for under-16s.",
  },
] as const
