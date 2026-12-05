import { SiteHeader } from "./header"
import { SiteFooter } from "./footer"

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </>
  )
}

export function PageIntro({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <section className="bg-mint-100">
      <div className="nb-container py-12 md:py-16">
        <p className="nb-eyebrow">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-h1 font-extrabold text-ink md:text-[3rem] md:leading-[1.08]">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{lead}</p>}
        {children}
      </div>
    </section>
  )
}
