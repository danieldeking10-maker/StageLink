import { useMemo, useState } from 'react'
import {
  Tags,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Building2,
  Database,
  MoreHorizontal,
  Mic2,
  Guitar,
  Disc3,
  ClipboardList,
  Piano,
  Music,
  Drum,
  Sparkles,
  Star,
  AlertTriangle,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Field,
  Input,
  Modal,
  PageHeader,
  SectionCard,
  Select,
  StatCard,
  Switch,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { categories as seedCategories } from '@/data/mock'
import { cn, slugify } from '@/lib/utils'

const ICONS = { Mic2, Guitar, Disc3, ClipboardList, Piano, Music, Drum, Sparkles, Star }
const ICON_KEYS = Object.keys(ICONS)

function CatIcon({ name, className }) {
  const Cmp = ICONS[name] || Sparkles
  return <Cmp className={className} strokeWidth={2.2} />
}

function seed() {
  return seedCategories.map((c, i) => ({
    ...c,
    enabled: true,
    featured: i < 2,
    bookings: c.count * 6,
    order: i + 1,
    parent: 'None',
    commission: 5,
    description: c.blurb,
  }))
}

export default function Categories() {
  const { pushToast } = useApp()
  const [list, setList] = useState(seed)
  const [modal, setModal] = useState(null) // { mode, id }
  const [form, setForm] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)

  const totals = useMemo(() => {
    const providersListed = list.reduce((s, c) => s + c.count, 0)
    return {
      total: list.length,
      active: list.filter((c) => c.enabled).length,
      providersListed,
      empty: list.filter((c) => c.count === 0).length,
    }
  }, [list])

  function openAdd() {
    setForm({ label: '', slug: '', description: '', icon: 'Music', parent: 'None', commission: 5 })
    setModal({ mode: 'add' })
  }

  function openEdit(cat) {
    setForm({ ...cat })
    setModal({ mode: 'edit', id: cat.id ?? cat.key })
  }

  function save() {
    if (modal.mode === 'add') {
      const id = `cat-${Date.now()}`
      setList((prev) => [
        ...prev,
        {
          id,
          key: slugify(form.slug || form.label) || id,
          label: form.label,
          blurb: form.description,
          description: form.description,
          icon: form.icon,
          parent: form.parent,
          commission: Number(form.commission) || 0,
          count: 0,
          bookings: 0,
          enabled: true,
          featured: false,
          order: prev.length + 1,
          accent: 'from-plum-700 to-plum-500',
        },
      ])
      pushToast({ tone: 'green', title: 'Category added', description: `${form.label} is now available in the catalogue.` })
    } else {
      setList((prev) =>
        prev.map((c) =>
          (c.id ?? c.key) === modal.id
            ? { ...c, ...form, commission: Number(form.commission) || 0, key: slugify(form.slug || form.label) || c.key }
            : c,
        ),
      )
      pushToast({ title: 'Category updated', description: `${form.label} was saved.` })
    }
    setModal(null)
  }

  function toggle(id, field) {
    setList((prev) => prev.map((c) => ((c.id ?? c.key) === id ? { ...c, [field]: !c[field] } : c)))
  }

  function confirmDelete() {
    setList((prev) => prev.filter((c) => (c.id ?? c.key) !== (deleteTarget.id ?? deleteTarget.key)))
    pushToast({ tone: 'red', title: 'Category deleted', description: `${deleteTarget.label} was removed from the catalogue.` })
    setDeleteTarget(null)
  }

  function move(id, dir) {
    setList((prev) => {
      const idx = prev.findIndex((c) => (c.id ?? c.key) === id)
      const swap = idx + dir
      if (idx < 0 || swap < 0 || swap >= prev.length) return prev
      const next = [...prev]
      ;[next[idx], next[swap]] = [next[swap], next[idx]]
      return next.map((c, i) => ({ ...c, order: i + 1 }))
    })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Catalogue"
        title="Entertainment Categories"
        description="Manage the service categories clients browse, their homepage placement and platform commission."
        actions={
          <Button variant="primary" size="sm" icon={Plus} onClick={openAdd}>
            Add category
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total categories" value={totals.total} icon={Tags} tone="plum" />
        <StatCard label="Active" value={totals.active} sub="Visible to clients" icon={CheckCircle2} tone="green" />
        <StatCard label="Providers listed" value={totals.providersListed.toLocaleString()} icon={Building2} tone="gold" />
        <StatCard label="Categories with zero listings" value={totals.empty} icon={Database} tone="amber" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((cat) => {
          const id = cat.id ?? cat.key
          return (
            <Card key={id} className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white', cat.accent)}>
                  <CatIcon name={cat.icon} className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-[14px] font-bold text-ink-900">{cat.label}</h3>
                    {cat.featured && <Badge tone="gold">Featured</Badge>}
                  </div>
                  <p className="mt-0.5 font-mono text-[11.5px] text-ink-400">/{cat.key}</p>
                </div>
                <button
                  type="button"
                  onClick={() => move(id, -1)}
                  title="Move up"
                  className="rounded-lg p-1 text-ink-400 transition hover:bg-cream-200"
                >
                  <MoreHorizontal className="size-4" />
                </button>
              </div>

              <p className="line-clamp-2 text-[12.5px] text-ink-500">{cat.description}</p>

              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: 'Providers', value: cat.count },
                  { label: 'Bookings', value: cat.bookings },
                  { label: 'Order', value: cat.order },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl bg-cream-100 px-2 py-2">
                    <p className="font-display text-[16px] font-extrabold text-ink-900">{s.value}</p>
                    <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-400">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 border-t border-cream-200 pt-3">
                <Switch label="Enabled" checked={cat.enabled} onChange={() => toggle(id, 'enabled')} />
                <Switch label="Featured on homepage" checked={cat.featured} onChange={() => toggle(id, 'featured')} />
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" icon={Pencil} onClick={() => openEdit(cat)}>
                  Edit
                </Button>
                <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setDeleteTarget(cat)}>
                  Delete
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Add / Edit modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.mode === 'add' ? 'Add category' : 'Edit category'}
        subtitle="Categories group service providers across the marketplace."
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setModal(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" icon={CheckCircle2} disabled={!form.label} onClick={save}>
              {modal?.mode === 'add' ? 'Add category' : 'Save changes'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category name" required>
              <Input value={form.label || ''} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} placeholder="e.g. Comedians & Hosts" />
            </Field>
            <Field label="Slug" hint="Used in URLs and filters.">
              <Input
                value={form.slug || ''}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="auto-generated if empty"
              />
            </Field>
          </div>

          <Field label="Description">
            <Textarea value={form.description || ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} />
          </Field>

          <Field label="Icon">
            <div className="flex flex-wrap gap-2">
              {ICON_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, icon: key }))}
                  className={cn(
                    'grid size-10 place-items-center rounded-xl border transition',
                    form.icon === key ? 'border-gold-500 bg-gold-50 text-plum-800' : 'border-cream-300 text-ink-500 hover:border-plum-200',
                  )}
                >
                  <CatIcon name={key} className="size-4.5" />
                </button>
              ))}
            </div>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Parent category">
              <Select value={form.parent || 'None'} onChange={(e) => setForm((f) => ({ ...f, parent: e.target.value }))}>
                <option>None</option>
                {list.map((c) => (
                  <option key={c.key}>{c.label}</option>
                ))}
              </Select>
            </Field>
            <Field label="Commission %" hint="Platform fee applied to bookings in this category.">
              <Input
                type="number"
                min="0"
                max="30"
                value={form.commission ?? 5}
                onChange={(e) => setForm((f) => ({ ...f, commission: e.target.value }))}
              />
            </Field>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete category"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" icon={Trash2} onClick={confirmDelete}>
              Delete category
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-[13px] text-ink-700">
            Are you sure you want to delete <strong>{deleteTarget?.label}</strong>? This action cannot be undone.
          </p>
          {deleteTarget?.count > 0 && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[12.5px] text-amber-800">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                {deleteTarget.count} providers are currently listed in this category. They will be reassigned to
                <strong> Other Entertainment Professional</strong>.
              </span>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
