import { Anchor, Baby, ScanSearch, ShieldCheck, Siren, Smile, Sparkles, Sun, type LucideIcon } from "lucide-react"

const map: Record<string, LucideIcon> = {
  "new-patient-exam": ScanSearch,
  "hygiene-clean": Sparkles,
  "emergency-appointment": Siren,
  "white-filling": ShieldCheck,
  "teeth-whitening": Sun,
  "clear-aligners-consultation": Smile,
  "implant-consultation": Anchor,
  "childrens-check-up": Baby,
}

export function TreatmentIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = map[slug] ?? Sparkles
  return <Icon className={className} aria-hidden="true" />
}
