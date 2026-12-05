"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export function Faq({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <Accordion type="single" collapsible className="divide-y divide-line rounded-[var(--radius)] border border-line bg-white px-5 md:px-7">
      {items.map((f, i) => (
        <AccordionItem key={f.q} value={`q${i}`} className="border-0">
          <AccordionTrigger className="min-h-14 py-4 text-left text-base font-semibold text-ink hover:no-underline">
            {f.q}
          </AccordionTrigger>
          <AccordionContent className="pb-5 text-[0.9375rem] leading-relaxed text-ink-muted">{f.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
