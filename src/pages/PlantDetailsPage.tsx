import {
  ArrowLeft,
  CalendarPlus,
  Camera,
  Droplets,
  MapPin,
  NotebookPen,
  Sprout,
  Sun,
  Thermometer,
  TrendingUp,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Badge, HealthBadge, sunlightLabel } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { Modal } from '@/components/common/Modal'
import { PlantImage } from '@/components/common/PlantImage'
import { useGardenStore } from '@/store/useGardenStore'
import type { TaskType } from '@/types'
import { formatFullDate, formatRelativeDay } from '@/utils/dates'

export function PlantDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const plant = useGardenStore((s) => s.plants.find((p) => p.id === id))
  const activities = useGardenStore((s) =>
    s.activities.filter((a) => a.plantId === id),
  )
  const markPlantWatered = useGardenStore((s) => s.markPlantWatered)
  const addPlantNote = useGardenStore((s) => s.addPlantNote)
  const addPlantPhoto = useGardenStore((s) => s.addPlantPhoto)
  const addTask = useGardenStore((s) => s.addTask)
  const addGrowthEntry = useGardenStore((s) => s.addGrowthEntry)
  const deletePlant = useGardenStore((s) => s.deletePlant)

  const [noteOpen, setNoteOpen] = useState(false)
  const [noteTitle, setNoteTitle] = useState('')
  const [noteBody, setNoteBody] = useState('')

  const [taskOpen, setTaskOpen] = useState(false)
  const [taskType, setTaskType] = useState<TaskType>('fertilizing')
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDate, setTaskDate] = useState(() => new Date().toISOString().slice(0, 10))

  const [growthOpen, setGrowthOpen] = useState(false)
  const [heightCm, setHeightCm] = useState('45')
  const [growthNote, setGrowthNote] = useState('')

  if (!plant) {
    return (
      <EmptyState
        title="Plant not found"
        description="This plant may have been removed from your garden."
        action={
          <Link to="/garden">
            <Button>Back to My Garden</Button>
          </Link>
        }
      />
    )
  }

  const maxHeight = Math.max(...plant.growthHistory.map((g) => g.heightCm), 10)

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        addPlantPhoto(plant.id, reader.result, `Updated photo on ${new Date().toLocaleDateString()}`)
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/garden"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-charcoal-muted hover:text-forest"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Garden
        </Link>
        <Button
          variant="ghost"
          size="sm"
          className="text-terracotta hover:bg-terracotta-soft"
          onClick={() => {
            if (window.confirm(`Remove ${plant.name} from My Garden?`)) {
              deletePlant(plant.id)
              navigate('/garden')
            }
          }}
        >
          Remove plant
        </Button>
      </div>

      {/* Hero Profile Card */}
      <section className="card-surface overflow-hidden">
        <div className="relative h-56">
          <PlantImage src={plant.imageUrl} alt={plant.name} className="h-full w-full" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <HealthBadge status={plant.health} />
            <Badge className="bg-white/90 capitalize">{plant.environment}</Badge>
          </div>
        </div>

        <div className="p-4 flex flex-col">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
              {plant.scientificName}
            </p>
            <h1 className="mt-0.5 text-3xl font-medium text-charcoal">{plant.name}</h1>
            <p className="mt-0.5 text-xs text-charcoal-muted flex items-center gap-1.5">
              <span>{plant.species}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {plant.location}
              </span>
            </p>

            {plant.healthNote && (
              <div className="mt-3 rounded-2xl bg-sun-soft px-3.5 py-2.5 text-xs font-medium text-[#7d5b12]">
                {plant.healthNote}
              </div>
            )}

            <p className="mt-3 text-xs leading-relaxed text-charcoal/90">
              {plant.careInstructions}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="mt-4 grid grid-cols-2 gap-2 pt-4 border-t border-charcoal/8">
            <Button size="sm" onClick={() => markPlantWatered(plant.id)}>
              <Droplets className="h-3.5 w-3.5" />
              Watered
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setNoteOpen(true)}>
              <NotebookPen className="h-3.5 w-3.5" />
              Add note
            </Button>
            <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-charcoal/15 bg-white px-3 text-xs font-semibold text-charcoal">
              <Camera className="h-3.5 w-3.5" />
              Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
            </label>
            <Button size="sm" variant="outline" onClick={() => setTaskOpen(true)}>
              <CalendarPlus className="h-3.5 w-3.5" />
              Schedule
            </Button>
          </div>
        </div>
      </section>

      {/* Care Requirements Grid */}
      <section className="grid grid-cols-2 gap-3">
        <InfoTile
          icon={<Droplets className="h-5 w-5 text-water" />}
          label="Watering schedule"
          value={`Every ${plant.wateringFrequencyDays} days`}
          sub={`Next: ${formatRelativeDay(plant.nextWateringAt)}`}
        />
        <InfoTile
          icon={<Sun className="h-5 w-5 text-[#c99626]" />}
          label="Sunlight"
          value={sunlightLabel(plant.sunlight)}
          sub={`Added ${formatFullDate(plant.dateAdded)}`}
        />
        <InfoTile
          icon={<Thermometer className="h-5 w-5 text-terracotta" />}
          label="Climate"
          value={plant.temperatureRange}
          sub={`Humidity: ${plant.humidity}`}
        />
        <InfoTile
          icon={<Sprout className="h-5 w-5 text-forest" />}
          label="Soil & Fertilizer"
          value={plant.soilPreference.split(' ').slice(0, 4).join(' ')}
          sub={plant.fertilizerNote}
        />
      </section>

      {/* Growth History & Activity Timeline */}
      <section className="grid gap-4">
        {/* Growth History */}
        <div className="card-surface p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-medium text-charcoal flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-forest" />
                Growth history
              </h2>
              <p className="text-xs text-charcoal-muted">Measured height over time</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => setGrowthOpen(true)}>
              Log height
            </Button>
          </div>

          <div className="flex h-40 items-end gap-4 px-2">
            {plant.growthHistory.map((g) => {
              const pct = Math.max(18, Math.round((g.heightCm / maxHeight) * 100))
              return (
                <div key={g.id} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-semibold text-forest">{g.heightCm} cm</span>
                  <div className="flex h-28 w-full items-end">
                    <div
                      className="w-full rounded-t-2xl bg-gradient-to-t from-forest to-sage transition-all"
                      style={{ height: `${pct}%` }}
                      title={g.note || `${g.heightCm} cm`}
                    />
                  </div>
                  <span className="text-[11px] text-charcoal-muted">
                    {formatFullDate(g.date).split(',')[0]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="card-surface p-6">
          <h2 className="text-xl font-medium text-charcoal mb-4">Activity timeline</h2>
          {activities.length === 0 ? (
            <p className="py-8 text-center text-sm text-charcoal-muted">
              No care notes logged yet. Mark as watered or add a note above!
            </p>
          ) : (
            <ol className="relative space-y-4 border-l-2 border-sage-soft pl-5">
              {activities.map((a) => (
                <li key={a.id} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-forest ring-4 ring-white" />
                  <p className="text-sm font-semibold text-charcoal">{a.title}</p>
                  {a.note && <p className="mt-0.5 text-xs text-charcoal-muted">{a.note}</p>}
                  <p className="mt-1 text-[11px] font-medium text-forest/70">
                    {formatFullDate(a.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {/* Modals */}
      <Modal open={noteOpen} onClose={() => setNoteOpen(false)} title="Add a care note">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!noteTitle.trim()) return
            addPlantNote(plant.id, noteTitle.trim(), noteBody.trim())
            setNoteTitle('')
            setNoteBody('')
            setNoteOpen(false)
          }}
        >
          <input
            required
            placeholder="Title (e.g., Noticed a new leaf!)"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
          />
          <textarea
            rows={3}
            placeholder="Optional observation..."
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            className="w-full rounded-xl border border-charcoal/15 bg-cream/40 p-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setNoteOpen(false)}>Cancel</Button>
            <Button type="submit">Save note</Button>
          </div>
        </form>
      </Modal>

      <Modal open={taskOpen} onClose={() => setTaskOpen(false)} title={`Schedule care for ${plant.name}`}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            addTask({
              plantId: plant.id,
              plantName: plant.name,
              type: taskType,
              title: taskTitle.trim() || `${taskType} for ${plant.name}`,
              dueDate: new Date(`${taskDate}T09:00:00`).toISOString(),
            })
            setTaskTitle('')
            setTaskOpen(false)
          }}
        >
          <select
            value={taskType}
            onChange={(e) => setTaskType(e.target.value as TaskType)}
            className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm"
          >
            <option value="watering">Watering</option>
            <option value="fertilizing">Fertilizing</option>
            <option value="pruning">Pruning</option>
            <option value="repotting">Repotting</option>
            <option value="cleaning">Cleaning leaves</option>
            <option value="maintenance">General maintenance</option>
          </select>
          <input
            placeholder="Task title"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm"
          />
          <input
            type="date"
            value={taskDate}
            onChange={(e) => setTaskDate(e.target.value)}
            className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setTaskOpen(false)}>Cancel</Button>
            <Button type="submit">Add to calendar</Button>
          </div>
        </form>
      </Modal>

      <Modal open={growthOpen} onClose={() => setGrowthOpen(false)} title="Log plant growth">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            addGrowthEntry(plant.id, Number(heightCm) || 30, growthNote)
            setGrowthNote('')
            setGrowthOpen(false)
          }}
        >
          <input
            type="number"
            min={1}
            value={heightCm}
            onChange={(e) => setHeightCm(e.target.value)}
            placeholder="Height in cm"
            className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm"
          />
          <input
            value={growthNote}
            onChange={(e) => setGrowthNote(e.target.value)}
            placeholder="Optional note (e.g., two new shoots)"
            className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setGrowthOpen(false)}>Cancel</Button>
            <Button type="submit">Save height</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

function InfoTile({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode
  label: string
  value: string
  sub: string
}) {
  return (
    <div className="card-surface p-5">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cream">
        {icon}
      </div>
      <p className="text-xs font-semibold text-charcoal-muted">{label}</p>
      <p className="mt-1 text-sm font-semibold text-charcoal capitalize">{value}</p>
      <p className="mt-1 text-xs text-charcoal-muted line-clamp-2">{sub}</p>
    </div>
  )
}
