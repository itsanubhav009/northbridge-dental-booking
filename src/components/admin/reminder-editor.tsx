"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { CheckCircle2, CircleDashed, Mail, MessageCircle, Smartphone } from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"
import { actions, useClinicNow, useStore } from "@/lib/store"
import type { ReminderTemplates } from "@/lib/types"
import { TEMPLATE_VARIABLES, defaultTemplates, renderTemplate, smsSegments, templateVars } from "@/lib/templates"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Channel = "sms" | "whatsapp" | "email"
type Status = Record<"calendar" | "sms" | "whatsapp" | "scheduling" | "email", string | null>

function VariableChips({ onInsert }: { onInsert: (key: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Insert a variable">
      {TEMPLATE_VARIABLES.map((v) => (
        <button key={v.key} type="button" onClick={() => onInsert(v.key)} className="min-h-9 rounded-lg border border-line bg-white px-2.5 font-mono text-xs font-semibold text-teal-800 hover:border-teal-600 hover:bg-mint-50">
          {`{${v.key}}`}
        </button>
      ))}
    </div>
  )
}

function TemplateArea({
  value,
  onChange,
  rows,
  label,
  inputRef,
}: {
  value: string
  onChange: (v: string) => void
  rows: number
  label: string
  inputRef: (el: HTMLTextAreaElement | null) => void
}) {
  return (
    <textarea
      ref={inputRef}
      value={value}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="w-full rounded-xl border border-input bg-white p-3.5 font-mono text-[0.875rem] leading-relaxed text-ink focus-visible:outline-3 focus-visible:outline-teal-600"
    />
  )
}

export function ReminderEditor() {
  const store = useStore()
  const now = useClinicNow()
  const [draft, setDraft] = useState<ReminderTemplates | null>(null)
  const [tab, setTab] = useState<Channel>("whatsapp")
  const [status, setStatus] = useState<Status | null>(null)
  const [statusError, setStatusError] = useState(false)
  const areas = useRef<Partial<Record<string, HTMLTextAreaElement | null>>>({})

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start editing from the saved templates once they load
    if (store && !draft) setDraft(store.templates)
  }, [store, draft])

  useEffect(() => {
    fetch("/api/integrations")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setStatus)
      .catch(() => setStatusError(true))
  }, [])

  const sample = useMemo(() => {
    if (!store || !now) return null
    return (
      store.bookings.find((b) => b.date >= now.date && b.status === "confirmed" && !b.seeded) ??
      store.bookings.find((b) => b.date >= now.date && b.status === "confirmed") ??
      null
    )
  }, [store, now])

  if (!store || !draft) return <Skeleton className="mt-6 h-[640px] w-full rounded-2xl" />

  const origin = typeof window === "undefined" ? "" : window.location.origin
  const vars = sample
    ? templateVars(sample, origin)
    : templateVars({ firstName: "Sophie", treatmentSlug: "hygiene-clean", date: "2026-12-10", start: "09:15", clinicianId: "pn", ref: "NB-SAMPLE", token: "x" }, origin)
  const dirty = JSON.stringify(draft) !== JSON.stringify(store.templates)

  const insert = (field: keyof ReminderTemplates, key: string) => {
    const el = areas.current[field]
    const value = String(draft[field])
    const token = `{${key}}`
    if (!el) return setDraft({ ...draft, [field]: value + token })
    const s = el.selectionStart ?? value.length
    const e = el.selectionEnd ?? value.length
    const next = value.slice(0, s) + token + value.slice(e)
    setDraft({ ...draft, [field]: next })
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(s + token.length, s + token.length)
    })
  }

  const smsText = renderTemplate(draft.sms, vars)
  const seg = smsSegments(smsText)

  const integrations = [
    { label: "Calendar sync", value: status?.calendar, env: "CALCOM_* or GOOGLE_*" },
    { label: "Text messages", value: status?.sms, env: "TWILIO_SMS_FROM" },
    { label: "WhatsApp", value: status?.whatsapp, env: "TWILIO_WHATSAPP_FROM" },
    { label: "Scheduled reminders", value: status?.scheduling, env: "TWILIO_MESSAGING_SERVICE_SID" },
    { label: "Email", value: status?.email, env: "RESEND_API_KEY" },
  ]

  return (
    <div className="pt-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-white p-5 md:p-6" aria-labelledby="when-h">
            <h2 id="when-h" className="text-lg font-bold text-ink">When to send</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {([
                ["send24h", "The day before", "At the same time as the appointment"],
                ["send2h", "2 hours before", "A short nudge on the day"],
              ] as const).map(([k, l, d]) => (
                <label key={k} className="flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-xl border border-line p-4">
                  <span>
                    <span className="block font-semibold text-ink">{l}</span>
                    <span className="block text-sm text-ink-muted">{d}</span>
                  </span>
                  <Switch checked={draft[k]} onCheckedChange={(v) => setDraft({ ...draft, [k]: v })} aria-label={l} />
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 md:p-6" aria-labelledby="tpl-h">
            <h2 id="tpl-h" className="text-lg font-bold text-ink">Message templates</h2>
            <Tabs value={tab} onValueChange={(v) => setTab(v as Channel)} className="mt-4">
              <TabsList className="h-auto rounded-xl bg-mint-50 p-1">
                <TabsTrigger value="whatsapp" className="min-h-10 rounded-lg px-3"><MessageCircle className="size-4" />WhatsApp</TabsTrigger>
                <TabsTrigger value="sms" className="min-h-10 rounded-lg px-3"><Smartphone className="size-4" />Text</TabsTrigger>
                <TabsTrigger value="email" className="min-h-10 rounded-lg px-3"><Mail className="size-4" />Email</TabsTrigger>
              </TabsList>
              <TabsContent value="whatsapp" className="mt-4 space-y-3">
                <TemplateArea value={draft.whatsapp} rows={6} label="WhatsApp message template" onChange={(v) => setDraft({ ...draft, whatsapp: v })} inputRef={(el) => { areas.current.whatsapp = el }} />
                <VariableChips onInsert={(k) => insert("whatsapp", k)} />
                <p className="text-sm text-ink-muted">WhatsApp reminders to customers who opted in must use a pre-approved template when sent outside a 24-hour chat window. Keep variables in the same places once approved.</p>
              </TabsContent>
              <TabsContent value="sms" className="mt-4 space-y-3">
                <TemplateArea value={draft.sms} rows={5} label="Text message template" onChange={(v) => setDraft({ ...draft, sms: v })} inputRef={(el) => { areas.current.sms = el }} />
                <VariableChips onInsert={(k) => insert("sms", k)} />
                <p className={cn("text-sm nb-tnum", seg.segments > 2 ? "font-semibold text-warning" : "text-ink-muted")}>
                  {smsText.length} characters with real values · {seg.segments} SMS {seg.segments === 1 ? "part" : "parts"}{seg.unicode ? " (contains special characters)" : ""}
                </p>
              </TabsContent>
              <TabsContent value="email" className="mt-4 space-y-3">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink">Subject</span>
                  <Input value={draft.emailSubject} onChange={(e) => setDraft({ ...draft, emailSubject: e.target.value })} className="h-11 rounded-xl font-mono text-[0.875rem]" />
                </label>
                <TemplateArea value={draft.emailBody} rows={9} label="Email body template" onChange={(v) => setDraft({ ...draft, emailBody: v })} inputRef={(el) => { areas.current.emailBody = el }} />
                <VariableChips onInsert={(k) => insert("emailBody", k)} />
              </TabsContent>
            </Tabs>
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm font-semibold text-ink-muted">Preview{sample ? ` · ${sample.firstName}'s booking` : ""}</p>
            <div className="mt-3 rounded-[1.5rem] bg-[#eef5f3] p-4 ring-1 ring-line" data-testid="template-preview">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-ink-muted">
                <span className="grid size-6 place-items-center rounded-full bg-teal-800 text-[0.625rem] font-bold text-white" aria-hidden="true">NB</span>
                Northbridge Dental · {tab === "sms" ? "Text" : tab === "whatsapp" ? "WhatsApp" : "Email"}
              </div>
              {tab === "email" && <p className="mb-2 text-sm font-bold text-ink">{renderTemplate(draft.emailSubject, vars)}</p>}
              <p className="rounded-2xl rounded-tl-md bg-white px-4 py-3 text-[0.9375rem] leading-relaxed whitespace-pre-line text-ink shadow-nb-xs [overflow-wrap:anywhere]">
                {renderTemplate(tab === "email" ? draft.emailBody : draft[tab], vars)}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              className="flex-1"
              disabled={!dirty}
              data-testid="save-templates"
              onClick={() => {
                actions.setTemplates(draft)
                toast.success("Templates saved", { description: "New bookings use them from now on." })
              }}
            >
              Save templates
            </Button>
            <Button variant="outline" onClick={() => setDraft(defaultTemplates)}>Defaults</Button>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-bold text-ink">Integrations</h2>
            {statusError ? (
              <p className="mt-2 text-sm text-destructive">Couldn&rsquo;t check integration status. Reload to try again.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {integrations.map((i) => (
                  <li key={i.label} className="flex items-start gap-2.5 text-sm">
                    {!status ? (
                      <span className="mt-0.5 size-4 animate-pulse rounded-full bg-mint-100" aria-hidden="true" />
                    ) : i.value ? (
                      <CheckCircle2 className="mt-0.5 size-4 text-success" aria-hidden="true" />
                    ) : (
                      <CircleDashed className="mt-0.5 size-4 text-ink-muted" aria-hidden="true" />
                    )}
                    <span>
                      <span className="block font-semibold text-ink">{i.label}</span>
                      <span className="block text-ink-muted">{!status ? "Checking…" : i.value ? `Live via ${i.value}` : `Demo mode · set ${i.env}`}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
