import Link from "next/link"
import { PageShell } from "@/components/site/page-shell"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <PageShell>
      <div className="nb-container flex flex-col items-start py-24 md:py-32">
        <p className="nb-eyebrow">404</p>
        <h1 className="mt-3 text-h1 font-extrabold text-ink">That page isn&rsquo;t here</h1>
        <p className="mt-3 max-w-lg text-lg text-ink-muted">The link may be old. You can still book in about a minute.</p>
        <div className="mt-8 flex gap-3">
          <Link href="/book" className={buttonVariants({ variant: "cta", size: "lg" })}>Book an appointment</Link>
          <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>Home</Link>
        </div>
      </div>
    </PageShell>
  )
}
