import type { Treatment, TreatmentCategory } from "@/lib/types"

export const categoryLabels: Record<TreatmentCategory, string> = {
  checkups: "Check-ups & hygiene",
  cosmetic: "Cosmetic",
  restorative: "Restorative",
  urgent: "Urgent care",
}

export const treatments: Treatment[] = [
  {
    slug: "new-patient-exam",
    name: "New patient exam",
    short: "Full check-up with X-rays and a written treatment plan.",
    category: "checkups",
    durationMin: 40,
    pricePence: 7500,
    priceFrom: false,
    clinicianIds: ["ao", "th", "ed"],
    intro:
      "Your first visit. We check your teeth, gums, bite and soft tissues, take the X-rays we need and talk you through what we find.",
    whatToExpect: [
      "A short chat about your dental history and anything that's bothering you.",
      "A full examination, including a mouth cancer screen.",
      "Digital X-rays if you haven't had any in the last 12 months.",
      "A written plan with prices for any treatment you need, emailed the same day.",
    ],
    included: ["Examination", "Up to 2 digital X-rays", "Mouth cancer screen", "Written treatment plan"],
    notIncluded: ["Hygiene clean (book separately)", "Any treatment on the day"],
    aftercare: "Nothing special. If we recommend treatment, you can book it straight from the plan we email you.",
    faqs: [
      { q: "How long does it take?", a: "About 40 minutes. Arrive five minutes early to fill in a short medical history form." },
      { q: "Do I need to bring anything?", a: "A list of any medicines you take, and your previous dentist's details if you have them." },
    ],
  },
  {
    slug: "hygiene-clean",
    name: "Hygiene clean",
    short: "Scale and polish with our hygienist, plus home-care advice.",
    category: "checkups",
    durationMin: 30,
    pricePence: 6500,
    priceFrom: false,
    clinicianIds: ["pn"],
    intro:
      "A thorough clean that removes plaque and tartar your toothbrush can't reach, followed by a polish and advice tailored to your gums.",
    whatToExpect: [
      "A gum health check and pocket measurements.",
      "Ultrasonic and hand scaling to remove tartar.",
      "Polish to lift surface staining.",
      "Simple, specific advice on brushing and interdental cleaning.",
    ],
    included: ["Gum health check", "Scale and polish", "Home-care plan"],
    notIncluded: ["Air-polish stain removal (+£20)", "Gum disease treatment"],
    aftercare: "Teeth can feel a little sensitive for a day. Avoid very hot or cold drinks if they do.",
    faqs: [
      { q: "How often should I come?", a: "Most people every six months. If you have gum disease, every three months." },
      { q: "Does it hurt?", a: "Usually not. Tell Priya if anything is uncomfortable and she'll adjust or use numbing gel." },
    ],
  },
  {
    slug: "emergency-appointment",
    name: "Emergency appointment",
    short: "Same-day help for pain, swelling or a broken tooth.",
    category: "urgent",
    durationMin: 30,
    pricePence: 9500,
    priceFrom: false,
    clinicianIds: ["ao", "th"],
    intro:
      "For toothache, a broken tooth, a lost filling or swelling. We find the cause, get you out of pain and plan the fix.",
    whatToExpect: [
      "A focused examination of the problem area.",
      "Any X-rays needed to diagnose it.",
      "Pain relief treatment where possible, such as a temporary filling or dressing.",
      "A clear quote for the permanent repair.",
    ],
    included: ["Assessment", "X-rays needed for diagnosis", "Temporary treatment to relieve pain"],
    notIncluded: ["Permanent fillings, crowns or root canal treatment"],
    aftercare: "Take painkillers as directed on the packet and avoid chewing on that side until the permanent repair.",
    faqs: [
      { q: "Can I be seen today?", a: "We hold emergency slots free every weekday. If the booking page shows none today, call us." },
      { q: "When should I go to A&E instead?", a: "If swelling affects your eye, breathing or swallowing, or you've had a serious injury to your face, call 999 or go to A&E." },
    ],
  },
  {
    slug: "white-filling",
    name: "White filling",
    short: "Tooth-coloured filling to repair decay or a small chip.",
    category: "restorative",
    durationMin: 45,
    pricePence: 12000,
    priceFrom: true,
    clinicianIds: ["ao", "th"],
    intro:
      "We remove decay and rebuild the tooth with a composite resin matched to your natural shade, so the repair is hard to spot.",
    whatToExpect: [
      "Local anaesthetic so you don't feel the treatment.",
      "Removal of decay or old filling material.",
      "Layered composite, shaped and hardened with a curing light.",
      "Bite check and polish.",
    ],
    included: ["Local anaesthetic", "One filling on one tooth", "Bite adjustment"],
    notIncluded: ["Larger fillings over two surfaces (from £165)", "Root canal treatment"],
    aftercare: "Wait for the numbness to wear off before you eat. The filling is fully set when you leave.",
    faqs: [
      { q: "Why is the price 'from'?", a: "£120 covers a small filling on one surface. Larger fillings cost more and we confirm the price before we start." },
      { q: "How long do white fillings last?", a: "Typically 7 to 10 years with good care and regular check-ups." },
    ],
  },
  {
    slug: "teeth-whitening",
    name: "Teeth whitening",
    short: "Custom trays and professional gel to use at home.",
    category: "cosmetic",
    durationMin: 30,
    pricePence: 29500,
    priceFrom: false,
    clinicianIds: ["ao", "ed"],
    intro:
      "Dentist-led home whitening. We check whitening is right for you, scan for custom trays and show you how to use the gel safely.",
    whatToExpect: [
      "A check that your teeth and gums are healthy enough for whitening.",
      "A digital scan for your custom trays.",
      "A shade record so you can see the change.",
      "A fitting visit 10 days later with your trays and gel.",
    ],
    included: ["Assessment", "Custom trays", "Two weeks of whitening gel", "Fitting and review"],
    notIncluded: ["Top-up gel (£25 per syringe)", "Whitening of crowns or fillings"],
    aftercare: "Some sensitivity is normal for a few days. Use the desensitising gel provided and skip a night if you need to.",
    faqs: [
      { q: "Is it safe?", a: "Yes, when prescribed by a dentist after a check. That's why the first appointment is an assessment." },
      { q: "How long do results last?", a: "Usually one to three years. Occasional top-ups keep the shade." },
    ],
  },
  {
    slug: "clear-aligners-consultation",
    name: "Clear aligners consultation",
    short: "Find out if clear aligners can straighten your teeth.",
    category: "cosmetic",
    durationMin: 30,
    pricePence: 0,
    priceFrom: false,
    clinicianIds: ["ed"],
    intro:
      "A no-cost first visit with Dr Durmaz to see whether clear aligners suit your teeth, how long treatment would take and what it would cost.",
    whatToExpect: [
      "A look at your bite and the alignment you'd like to change.",
      "A 3D scan and a preview of how your teeth could move.",
      "A written quote with the number of aligners and visits.",
    ],
    included: ["Consultation", "3D scan", "Movement preview", "Written quote"],
    notIncluded: ["Aligner treatment (from £2,400)", "Retainers after treatment"],
    aftercare: "Take your time. The quote stays valid for 90 days.",
    faqs: [
      { q: "Is the consultation really free?", a: "Yes. There's no charge and no obligation to go ahead." },
      { q: "How long does treatment take?", a: "Most cases take 6 to 12 months. We'll give you your estimate at the consultation." },
    ],
  },
  {
    slug: "implant-consultation",
    name: "Implant consultation",
    short: "Plan a replacement for one or more missing teeth.",
    category: "restorative",
    durationMin: 45,
    pricePence: 9500,
    priceFrom: false,
    clinicianIds: ["th"],
    intro:
      "Dr Haverford checks your bone and gum health, explains your options and gives you a staged plan and quote for implant treatment.",
    whatToExpect: [
      "A review of your medical history and the gap to fill.",
      "A 3D scan to measure bone height and width.",
      "A side-by-side of implants, bridges and dentures for your case.",
      "A written, staged plan with every cost listed.",
    ],
    included: ["Consultation", "3D scan", "Written plan and quote"],
    notIncluded: ["Implant surgery (from £2,250 per implant)", "Bone grafting if needed"],
    aftercare: "Nothing needed. We'll email your plan within two working days.",
    faqs: [
      { q: "Is the consultation fee taken off treatment?", a: "Yes. If you go ahead within 90 days, the £95 comes off your first stage." },
      { q: "Am I too old for implants?", a: "Age alone isn't a barrier. Bone and general health matter more, and we check both." },
    ],
  },
  {
    slug: "childrens-check-up",
    name: "Children's check-up",
    short: "Gentle check-up for under-16s, with fluoride varnish.",
    category: "checkups",
    durationMin: 20,
    pricePence: 3500,
    priceFrom: false,
    clinicianIds: ["ao", "pn"],
    intro:
      "A short, relaxed visit that keeps an eye on growing teeth and helps children feel at home in the dental chair.",
    whatToExpect: [
      "A count-the-teeth check with a mirror and light.",
      "Fluoride varnish to help protect against decay.",
      "Tips for brushing at home, aimed at your child's age.",
    ],
    included: ["Examination", "Fluoride varnish", "Brushing advice"],
    notIncluded: ["X-rays (only if needed, £15)", "Fissure sealants (£30 per tooth)"],
    aftercare: "No eating or drinking for 30 minutes after fluoride varnish.",
    faqs: [
      { q: "From what age?", a: "From the first tooth. Early visits make later ones easier." },
      { q: "Do I need to come too?", a: "Yes. A parent or guardian must attend with under-16s." },
    ],
  },
]

export const treatmentBySlug = (slug: string) => treatments.find((t) => t.slug === slug)

export const formatPrice = (t: Pick<Treatment, "pricePence" | "priceFrom">) => {
  if (t.pricePence === 0) return "Free"
  const pounds = (t.pricePence / 100).toLocaleString("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  })
  return t.priceFrom ? `from ${pounds}` : pounds
}

/** Extra treatments on the prices page that are quoted, not booked online. */
export const extraPrices: { group: string; items: { name: string; price: string; note?: string }[] }[] = [
  {
    group: "Restorative",
    items: [
      { name: "Larger white filling (2+ surfaces)", price: "from £165" },
      { name: "Root canal treatment, front tooth", price: "from £450" },
      { name: "Root canal treatment, back tooth", price: "from £650" },
      { name: "Porcelain crown", price: "from £695" },
      { name: "Single dental implant with crown", price: "from £2,250" },
    ],
  },
  {
    group: "Cosmetic",
    items: [
      { name: "Clear aligners, full course", price: "from £2,400" },
      { name: "Composite bonding, per tooth", price: "from £220" },
      { name: "Whitening top-up gel", price: "£25", note: "per syringe" },
    ],
  },
  {
    group: "Hygiene extras",
    items: [
      { name: "Air-polish stain removal", price: "£20", note: "added to a hygiene clean" },
      { name: "Fissure sealant, per tooth", price: "£30" },
      { name: "Sports mouthguard", price: "£95" },
    ],
  },
]
