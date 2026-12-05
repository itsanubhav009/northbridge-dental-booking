"use client"

import { Button } from "@/components/ui/button"

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="nb-container flex flex-1 flex-col items-start py-24">
      <p className="nb-eyebrow">Something went wrong</p>
      <h1 className="mt-3 text-h1 font-extrabold text-ink">This page didn&rsquo;t load properly</h1>
      <p className="mt-3 max-w-lg text-lg text-ink-muted">Try again. If it keeps happening, call the clinic on 07700 900418 and we&rsquo;ll book you by phone.</p>
      <Button variant="cta" size="lg" className="mt-8" onClick={reset}>Try again</Button>
    </main>
  )
}
