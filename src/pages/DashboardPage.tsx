import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Camera,
  CheckCircle2,
  Droplets,
  Leaf,
  Plus,
  Sparkles,
  Stethoscope,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { isToday, parseISO } from 'date-fns'
import { Badge, HealthBadge, taskTypeMeta } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { PlantImage } from '@/components/common/PlantImage'
import { PlantFormModal } from '@/components/plants/PlantFormModal'
import { WEEKLY_ACTIVITY_DATA } from '@/data/mockData'
import { useGardenStore } from '@/store/useGardenStore'
import { cn } from '@/utils/cn'
import { formatRelativeDay, getGreeting, isOverdue } from '@/utils/dates'

export function DashboardPage() {
  const user = useGardenStore((s) => s.user)
  const plants = useGardenStore((s) => s.plants)
  const tasks = useGardenStore((s) => s.tasks)
  const toggleTaskComplete = useGardenStore((s) => s.toggleTaskComplete)
  const markPlantWatered = useGardenStore((s) => s.markPlantWatered)
  const addPlant = useGardenStore((s) => s.addPlant)
  const [addOpen, setAddOpen] = useState(false)

  const attentionPlants = plants.filter(
    (p) => p.health === 'attention' || p.health === 'critical',
  )
  const wateringDueToday = tasks.filter(
    (t) =>
      !t.completed &&
      t.type === 'watering' &&
      (isToday(parseISO(t.dueDate)) || isOverdue(t.dueDate)),
  )
  const upcomingTasks = tasks
    .filter((t) => !t.completed)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5)
  const completedCount = tasks.filter((t) => t.completed).length

  const healthCounts = {
    thriving: plants.filter((p) => p.health === 'thriving').length,
    good: plants.filter((p) => p.health === 'good').length,
    attention: plants.filter((p) => p.health === 'attention').length,
    critical: plants.filter((p) => p.health === 'critical').length,
  }
  const maxWeekly = Math.max(...WEEKLY_ACTIVITY_DATA.map((d) => d.actions), 1)
  const firstName = user?.name?.split(' ')[0] ?? 'Gardener'

  return (
    <div className="space-y-4 animate-fade-up pb-2">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-forest p-5 text-white shadow-sm">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-sage/20 blur-2xl" />
        <div className="pointer-events-none absolute bottom-0 right-12 h-24 w-24 rounded-full bg-sun/15 blur-2xl" />

        <div className="relative z-10 flex flex-col gap-4">
          <div>
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-sun">
              <Sparkles className="h-3 w-3" />
              <span>Daily Garden Digest</span>
            </div>
            <h1 className="text-2xl font-medium leading-tight">
              {getGreeting()}, {firstName}!
              <span className="block text-sage-soft/95">Your garden is looking lovely.</span>
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-white/80">
              {wateringDueToday.length > 0
                ? `${wateringDueToday.length} ${wateringDueToday.length === 1 ? 'plant is' : 'plants are'} ready for a drink today.`
                : 'Every watering task is caught up!'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="accent" onClick={() => setAddOpen(true)} className="flex-1">
              <Plus className="h-3.5 w-3.5" />
              Add plant
            </Button>
            <Link to="/assistant" className="flex-1">
              <Button size="sm" className="w-full bg-white/15 text-white hover:bg-white/25">
                Ask AI
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Mobile Quick Tool Pills */}
      <section className="grid grid-cols-3 gap-2">
        <Link
          to="/calendar"
          className="card-surface flex flex-col items-center gap-1.5 p-3 text-center hover:border-forest/25"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-soft text-forest">
            <CalendarDays className="h-4.5 w-4.5" />
          </span>
          <span className="text-[11px] font-semibold text-charcoal">Calendar</span>
        </Link>
        <Link
          to="/identify"
          className="card-surface flex flex-col items-center gap-1.5 p-3 text-center hover:border-forest/25"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-water-soft text-water">
            <Camera className="h-4.5 w-4.5" />
          </span>
          <span className="text-[11px] font-semibold text-charcoal">Identify</span>
        </Link>
        <Link
          to="/diagnose"
          className="card-surface flex flex-col items-center gap-1.5 p-3 text-center hover:border-forest/25"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sun-soft text-[#9a7214]">
            <Stethoscope className="h-4.5 w-4.5" />
          </span>
          <span className="text-[11px] font-semibold text-charcoal">Diagnose</span>
        </Link>
      </section>

      {/* Summary KPIs */}
      <section className="grid grid-cols-2 gap-3">
        <StatCard
          label="Total Plants"
          value={plants.length}
          hint={`${plants.filter((p) => p.environment === 'indoor').length} in · ${plants.filter((p) => p.environment === 'outdoor').length} out`}
          icon={<Leaf className="h-4 w-4 text-forest" />}
          tone="bg-sage-soft"
        />
        <StatCard
          label="Watering Due"
          value={wateringDueToday.length}
          hint="Today or overdue"
          icon={<Droplets className="h-4 w-4 text-water" />}
          tone="bg-water-soft"
        />
        <StatCard
          label="Need Attention"
          value={attentionPlants.length}
          hint={attentionPlants.length ? attentionPlants.map((p) => p.name).join(', ') : 'All healthy'}
          icon={<AlertCircle className="h-4 w-4 text-[#b5831c]" />}
          tone="bg-sun-soft"
        />
        <StatCard
          label="Completed"
          value={completedCount}
          hint="Care streak: 6d"
          icon={<CheckCircle2 className="h-4 w-4 text-forest" />}
          tone="bg-sage-soft"
        />
      </section>

      {/* Watering & Upcoming Tasks */}
      <section className="space-y-4">
        <div className="space-y-4">
          <div className="card-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-medium text-charcoal">Today&apos;s watering queue</h2>
                <p className="text-[11px] text-charcoal-muted">
                  Tap once when watered.
                </p>
              </div>
              <Link
                to="/calendar"
                className="text-xs font-semibold text-forest hover:underline flex items-center gap-1"
              >
                All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {wateringDueToday.length === 0 ? (
              <div className="rounded-2xl bg-sage-soft/50 px-4 py-6 text-center">
                <CheckCircle2 className="mx-auto mb-1.5 h-7 w-7 text-forest" />
                <p className="text-xs font-semibold text-forest">All watered for today!</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {wateringDueToday.map((task) => {
                  const plant = plants.find((p) => p.id === task.plantId)
                  const overdue = isOverdue(task.dueDate)
                  return (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 rounded-2xl border border-charcoal/7 bg-cream/55 p-2.5"
                    >
                      <Link to={`/garden/${task.plantId}`} className="shrink-0">
                        <PlantImage
                          src={plant?.imageUrl ?? ''}
                          alt={task.plantName}
                          className="h-12 w-12 rounded-xl"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/garden/${task.plantId}`}
                            className="truncate text-xs font-semibold text-charcoal hover:text-forest"
                          >
                            {task.plantName}
                          </Link>
                          <Badge tone={overdue ? 'red' : 'amber'} className="px-2 py-0.5 text-[10px]">
                            {formatRelativeDay(task.dueDate)}
                          </Badge>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-charcoal-muted">
                          {plant?.species}
                        </p>
                      </div>
                      <Button
                        size="icon"
                        variant="primary"
                        aria-label={`Water ${task.plantName}`}
                        onClick={() => markPlantWatered(task.plantId)}
                        className="h-9 w-9 shrink-0"
                      >
                        <Droplets className="h-4 w-4" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Recently Added Plants */}
          <div className="card-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-medium text-charcoal">Recently cared for</h2>
              <Link
                to="/garden"
                className="text-xs font-semibold text-forest hover:underline flex items-center gap-1"
              >
                See all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {plants.slice(0, 4).map((plant) => (
                <Link
                  key={plant.id}
                  to={`/garden/${plant.id}`}
                  className="w-36 shrink-0 overflow-hidden rounded-2xl border border-charcoal/7 bg-cream/40"
                >
                  <div className="relative h-28 overflow-hidden">
                    <PlantImage
                      src={plant.imageUrl}
                      alt={plant.name}
                      className="h-full w-full"
                    />
                    <div className="absolute left-2 top-2">
                      <HealthBadge status={plant.health} />
                    </div>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate font-semibold text-xs text-charcoal">{plant.name}</p>
                    <p className="truncate text-[10px] text-charcoal-muted">{plant.species}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Health, Weekly Rhythm & Upcoming */}
        <div className="space-y-4">
          <div className="card-surface p-4">
            <h2 className="text-lg font-medium text-charcoal">Plant health overview</h2>
            <div className="mt-3 space-y-2.5">
              {[
                { key: 'thriving', label: 'Thriving', count: healthCounts.thriving, color: 'bg-forest' },
                { key: 'good', label: 'Good', count: healthCounts.good, color: 'bg-sage' },
                { key: 'attention', label: 'Needs attention', count: healthCounts.attention, color: 'bg-sun' },
                { key: 'critical', label: 'Critical', count: healthCounts.critical, color: 'bg-terracotta' },
              ].map((row) => {
                const pct = plants.length ? Math.round((row.count / plants.length) * 100) : 0
                return (
                  <div key={row.key}>
                    <div className="mb-1 flex justify-between text-[11px] font-medium">
                      <span className="text-charcoal">{row.label}</span>
                      <span className="text-charcoal-muted">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-cream-dark">
                      <div
                        className={cn('h-full rounded-full transition-all duration-500', row.color)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card-surface p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-charcoal">Weekly rhythm</h2>
              <Badge tone="green">20 actions</Badge>
            </div>
            <div className="mt-4 flex h-24 items-end justify-between gap-2">
              {WEEKLY_ACTIVITY_DATA.map((d) => {
                const h = Math.max(16, Math.round((d.actions / maxWeekly) * 100))
                return (
                  <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex h-18 w-full items-end">
                      <div
                        className="w-full rounded-t-lg bg-sage"
                        style={{ height: `${h}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-charcoal-muted">{d.day}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card-surface p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-lg font-medium text-charcoal">Upcoming tasks</h2>
              <CalendarDays className="h-4 w-4 text-forest" />
            </div>
            <div className="space-y-1.5">
              {upcomingTasks.map((t) => {
                const meta = taskTypeMeta(t.type)
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTaskComplete(t.id)}
                    className="flex w-full items-start gap-2.5 rounded-xl p-2 text-left hover:bg-cream cursor-pointer"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 rounded-full border-2 border-forest/35" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-charcoal">{t.title}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Badge tone={meta.tone} className="px-2 py-0.5 text-[10px]">
                          {meta.label}
                        </Badge>
                        <span className="text-[10px] text-charcoal-muted">
                          {formatRelativeDay(t.dueDate)}
                        </span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <PlantFormModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={(vals) =>
          addPlant({
            name: vals.name,
            species: vals.species,
            scientificName: vals.scientificName || vals.species,
            imageUrl: vals.imageUrl,
            environment: vals.environment,
            location: vals.location,
            wateringFrequencyDays: vals.wateringFrequencyDays,
            sunlight: vals.sunlight,
            humidity: vals.humidity,
            temperatureRange: vals.temperatureRange,
            soilPreference: vals.soilPreference,
            fertilizerNote: vals.fertilizerNote || 'Balanced liquid fertilizer monthly.',
            careInstructions: vals.careInstructions || 'Keep in suitable light and water when topsoil dries.',
            health: vals.health,
            healthNote: vals.healthNote,
          })
        }
      />
    </div>
  )
}

function StatCard({
  label,
  value,
  hint,
  icon,
  tone,
}: {
  label: string
  value: number
  hint: string
  icon: React.ReactNode
  tone: string
}) {
  return (
    <div className="card-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-charcoal-muted">{label}</p>
        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', tone)}>
          {icon}
        </div>
      </div>
      <p className="mt-2 font-display text-3xl font-medium text-charcoal">{value}</p>
      <p className="mt-1 truncate text-[11px] text-charcoal-muted">{hint}</p>
    </div>
  )
}
