export function AdminPageHeader({ title, lead, children }: { title: string; lead: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 pt-6 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold text-ink md:text-3xl">{title}</h1>
        <p className="mt-1 max-w-2xl text-ink-muted">{lead}</p>
      </div>
      {children}
    </div>
  )
}
