import type { Clinician } from "@/lib/types"

/** Fictional clinicians. Shown with initials only, never photos. */
export const clinicians: Clinician[] = [
  {
    id: "ao",
    name: "Dr Amara Osei",
    initials: "AO",
    role: "Dentist",
    focus: "Check-ups, fillings and whitening",
    days: [1, 2, 3, 4, 5],
    tone: "teal",
  },
  {
    id: "th",
    name: "Dr Tom Haverford",
    initials: "TH",
    role: "Dentist",
    focus: "Implants, crowns and emergency care",
    days: [1, 2, 4, 6],
    tone: "coral",
  },
  {
    id: "pn",
    name: "Priya Nandakumar",
    initials: "PN",
    role: "Dental hygienist",
    focus: "Hygiene cleans and gum health",
    days: [1, 2, 4, 5, 6],
    tone: "mint",
  },
  {
    id: "ed",
    name: "Dr Elif Durmaz",
    initials: "ED",
    role: "Dentist",
    focus: "Clear aligners and cosmetic work",
    days: [2, 3, 4, 5],
    tone: "ink",
  },
]

export const clinicianById = (id: string) => clinicians.find((c) => c.id === id)
