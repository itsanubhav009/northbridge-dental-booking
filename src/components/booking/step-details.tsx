"use client"

import { useId, useRef, useState } from "react"
import { Mail, MessageCircle, Smartphone } from "lucide-react"
import { cn } from "cn"
import type { ReminderChannel } from "@/lib/types"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export interface DetailsValues {
  firstName: string
  lastName: string
  email: string
  phone: string
  newPatient: boolean
  reminder: ReminderChannel
  notes: string
}

type Errors = Partial<Record<keyof DetailsValues, string>>

export function validateDetails(v: DetailsValues): Errors {
  const e: Errors = {}
  if (!v.firstName.trim()) e.firstName = "Enter your first name"
  if (!v.lastName.trim()) e.lastName = "Enter your last name"
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Enter an email like name@example.com"
  if (v.phone.replace(/[^\d]/g, "").length < 10) e.phone = "Enter a mobile number with at least 10 digits"
  return e
}

const channels: { value: ReminderChannel; label: string; icon: typeof Mail }[] = [
  { value: "sms", label: "Text", icon: Smartphone },
  { value: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { value: "email", label: "Email", icon: Mail },
]

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-destructive">
      {message}
    </p>
  )
}

export function StepDetails({
  values,
  onChange,
  onSubmit,
  submitting,
  formId,
}: {
  values: DetailsValues
  onChange: (v: DetailsValues) => void
  onSubmit: () => void
  submitting: boolean
  formId: string
}) {
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const uid = useId()
  const set = <K extends keyof DetailsValues>(k: K, val: DetailsValues[K]) => {
    const next = { ...values, [k]: val }
    onChange(next)
    if (touched) setErrors(validateDetails(next))
  }

  const field = (k: keyof DetailsValues) => ({
    id: `${uid}-${k}`,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined,
  })

  const labelCls = "mb-1.5 block text-sm font-semibold text-ink"
  const inputCls = "h-12 rounded-[var(--nb-radius-sm)] bg-white px-3.5 text-base shadow-none md:text-[0.9375rem]"

  return (
    <form
      id={formId}
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setTouched(true)
        const errs = validateDetails(values)
        setErrors(errs)
        const first = Object.keys(errs)[0]
        if (first) {
          formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(`${uid}-${first}`)}`)?.focus()
          return
        }
        onSubmit()
      }}
    >
      <h2 className="text-xl font-bold tracking-tight text-ink md:text-2xl">Your details</h2>
      <p className="mt-1 text-[0.9375rem] text-ink-muted">We only use these for this appointment and its reminders.</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-firstName`} className={labelCls}>First name</label>
          <Input {...field("firstName")} autoComplete="given-name" className={inputCls} value={values.firstName} onChange={(e) => set("firstName", e.target.value)} />
          <FieldError id={`${uid}-firstName-err`} message={errors.firstName} />
        </div>
        <div>
          <label htmlFor={`${uid}-lastName`} className={labelCls}>Last name</label>
          <Input {...field("lastName")} autoComplete="family-name" className={inputCls} value={values.lastName} onChange={(e) => set("lastName", e.target.value)} />
          <FieldError id={`${uid}-lastName-err`} message={errors.lastName} />
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className={labelCls}>Email address</label>
          <Input {...field("email")} type="email" inputMode="email" autoComplete="email" className={inputCls} value={values.email} onChange={(e) => set("email", e.target.value)} />
          <FieldError id={`${uid}-email-err`} message={errors.email} />
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className={labelCls}>Mobile</label>
          <Input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="07700 900123" className={inputCls} value={values.phone} onChange={(e) => set("phone", e.target.value)} />
          <FieldError id={`${uid}-phone-err`} message={errors.phone} />
        </div>
      </div>

      <fieldset className="mt-5">
        <legend className={labelCls}>Have you been to Northbridge before?</legend>
        <div className="grid grid-cols-2 gap-2">
          {[
            { v: false, l: "Yes, I have" },
            { v: true, l: "No, I'm new" },
          ].map((o) => (
            <label
              key={o.l}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[var(--nb-radius-sm)] border px-3.5 text-[0.9375rem] font-semibold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-600",
                values.newPatient === o.v ? "border-teal-800 bg-mint-50 text-ink" : "border-input bg-white text-ink hover:border-teal-400",
              )}
            >
              <input type="radio" name={`${uid}-new`} className="sr-only" checked={values.newPatient === o.v} onChange={() => set("newPatient", o.v)} />
              <span className={cn("grid size-5 place-items-center rounded-full border-2", values.newPatient === o.v ? "border-teal-800" : "border-input")} aria-hidden="true">
                {values.newPatient === o.v && <span className="size-2.5 rounded-full bg-teal-800" />}
              </span>
              {o.l}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className={labelCls}>Send my reminders by</legend>
        <div className="grid grid-cols-3 gap-2">
          {channels.map((c) => {
            const on = values.reminder === c.value
            return (
              <label
                key={c.value}
                className={cn(
                  "flex min-h-12 cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--nb-radius-sm)] border px-2 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-600 sm:flex-row sm:gap-2",
                  on ? "border-teal-800 bg-mint-50 text-teal-900" : "border-input bg-white text-ink hover:border-teal-400",
                )}
              >
                <input type="radio" name={`${uid}-reminder`} value={c.value} className="sr-only" checked={on} onChange={() => set("reminder", c.value)} />
                <c.icon className="size-4" aria-hidden="true" />
                {c.label}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="mt-5">
        <label htmlFor={`${uid}-notes`} className={labelCls}>
          Anything we should know? <span className="font-normal text-ink-muted">(optional)</span>
        </label>
        <Textarea
          {...field("notes")}
          rows={3}
          className="min-h-24 rounded-[var(--nb-radius-sm)] bg-white px-3.5 py-3 text-base shadow-none md:text-[0.9375rem]"
          placeholder="For example: nervous patient, or a tooth that's been sensitive"
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
        />
      </div>

      <p className="mt-4 text-[0.8125rem] leading-relaxed text-ink-muted">
        By booking you agree to our cancellation policy: changes are free up to 24 hours before. Nothing is charged now.
      </p>
      <button type="submit" hidden disabled={submitting} />
    </form>
  )
}
