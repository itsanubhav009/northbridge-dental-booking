import { cn } from "cn"

export function SectionHeading({
  eyebrow,
  title,
  lead,
  className,
  align = "left",
  id,
}: {
  eyebrow: string
  title: React.ReactNode
  lead?: React.ReactNode
  className?: string
  align?: "left" | "center"
  id?: string
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className="nb-eyebrow">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-h1 font-extrabold text-ink">{title}</h2>
      {lead && <p className="mt-4 text-lg leading-relaxed text-ink-muted">{lead}</p>}
    </div>
  )
}
