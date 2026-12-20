import {
  Droplets,
  LayoutGrid,
  List,
  MapPin,
  Pencil,
  Plus,
  Search,
  Sun,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { HealthBadge, sunlightLabel } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { PlantImage } from '@/components/common/PlantImage'
import { PlantFormModal } from '@/components/plants/PlantFormModal'
import { useGardenStore } from '@/store/useGardenStore'
import type { EnvironmentType, HealthStatus, Plant } from '@/types'
import { cn } from '@/utils/cn'
import { formatRelativeDay, isOverdue } from '@/utils/dates'

export function MyGardenPage() {
  const plants = useGardenStore((s) => s.plants)
  const addPlant = useGardenStore((s) => s.addPlant)
  const updatePlant = useGardenStore((s) => s.updatePlant)
  const deletePlant = useGardenStore((s) => s.deletePlant)
  const markPlantWatered = useGardenStore((s) => s.markPlantWatered)

  const [query, setQuery] = useState('')
  const [envFilter, setEnvFilter] = useState<'all' | EnvironmentType>('all')
  const [healthFilter, setHealthFilter] = useState<'all' | HealthStatus>('all')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Plant | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return plants.filter((p) => {
      if (envFilter !== 'all' && p.environment !== envFilter) return false
      if (healthFilter !== 'all' && p.health !== healthFilter) return false
      if (
        q &&
        !`${p.name} ${p.species} ${p.scientificName} ${p.location}`
          .toLowerCase()
          .includes(q)
      ) {
        return false
      }
      return true
    })
  }, [plants, query, envFilter, healthFilter])

  return (
    <div className="space-y-4 animate-fade-up pb-2">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium text-charcoal">My Garden</h1>
          <p className="text-xs text-charcoal-muted">
            {plants.length} plants tracked
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
        >
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>

      {/* Filters & View Toggle */}
      <div className="card-surface flex flex-col gap-2.5 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, species, room..."
            className="h-9.5 w-full rounded-xl border border-charcoal/12 bg-cream/50 pl-9 pr-3 text-xs focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={envFilter}
            onChange={(e) => setEnvFilter(e.target.value as 'all' | EnvironmentType)}
            aria-label="Filter by environment"
            className="h-9 flex-1 rounded-xl border border-charcoal/12 bg-white px-2.5 text-[11px] font-semibold text-charcoal"
          >
            <option value="all">All spots</option>
            <option value="indoor">Indoor</option>
            <option value="outdoor">Outdoor</option>
          </select>

          <select
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value as 'all' | HealthStatus)}
            aria-label="Filter by health"
            className="h-9 flex-1 rounded-xl border border-charcoal/12 bg-white px-2.5 text-[11px] font-semibold text-charcoal"
          >
            <option value="all">All health</option>
            <option value="thriving">Thriving</option>
            <option value="good">Good</option>
            <option value="attention">Attention</option>
            <option value="critical">Critical</option>
          </select>

          <div className="inline-flex shrink-0 rounded-xl border border-charcoal/12 bg-cream/60 p-0.5">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-label="Grid view"
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer transition-colors',
                view === 'grid' ? 'bg-white text-forest shadow-xs' : 'text-charcoal-muted',
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-label="List view"
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer transition-colors',
                view === 'list' ? 'bg-white text-forest shadow-xs' : 'text-charcoal-muted',
              )}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching plants yet"
          description="Try clearing your search or filters, or add a new green companion."
          action={
            <Button
              size="sm"
              onClick={() => {
                setQuery('')
                setEnvFilter('all')
                setHealthFilter('all')
              }}
              variant="secondary"
            >
              Reset filters
            </Button>
          }
        />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((plant) => {
            const overdue = isOverdue(plant.nextWateringAt)
            return (
              <article key={plant.id} className="card-surface overflow-hidden flex flex-col">
                <Link to={`/garden/${plant.id}`} className="relative h-32 block overflow-hidden">
                  <PlantImage
                    src={plant.imageUrl}
                    alt={plant.name}
                    className="h-full w-full"
                  />
                  <div className="absolute left-2 top-2">
                    <HealthBadge status={plant.health} />
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-3">
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <Link
                        to={`/garden/${plant.id}`}
                        className="font-display text-lg font-medium text-charcoal hover:text-forest block truncate"
                      >
                        {plant.name}
                      </Link>
                      <p className="truncate text-[10px] text-charcoal-muted">{plant.species}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(plant)
                        setModalOpen(true)
                      }}
                      aria-label={`Edit ${plant.name}`}
                      className="rounded-lg p-1 text-charcoal-muted hover:text-forest cursor-pointer shrink-0"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  </div>

                  <p className="mt-2 flex items-center gap-1 truncate text-[10px] text-charcoal-muted">
                    <MapPin className="h-3 w-3 shrink-0 text-forest" />
                    {plant.location}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-charcoal-muted">
                    <Sun className="h-3 w-3 shrink-0 text-[#c99626]" />
                    {sunlightLabel(plant.sunlight)}
                  </p>

                  <div className="mt-auto pt-2.5 flex items-center justify-between border-t border-charcoal/7">
                    <span
                      className={cn(
                        'flex items-center gap-1 text-[10px] font-semibold',
                        overdue ? 'text-terracotta' : 'text-water',
                      )}
                    >
                      <Droplets className="h-3 w-3" />
                      {formatRelativeDay(plant.nextWateringAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => markPlantWatered(plant.id)}
                      className="rounded-lg bg-sage-soft px-2 py-1 text-[10px] font-semibold text-forest hover:bg-sage-muted cursor-pointer"
                    >
                      Water
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="card-surface divide-y divide-charcoal/7 overflow-hidden">
          {filtered.map((plant) => (
            <div
              key={plant.id}
              className="flex items-center gap-3 p-3"
            >
              <Link to={`/garden/${plant.id}`} className="shrink-0">
                <PlantImage
                  src={plant.imageUrl}
                  alt={plant.name}
                  className="h-14 w-14 rounded-xl"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Link
                    to={`/garden/${plant.id}`}
                    className="font-display text-base font-medium text-charcoal truncate"
                  >
                    {plant.name}
                  </Link>
                  <HealthBadge status={plant.health} />
                </div>
                <p className="truncate text-[11px] text-charcoal-muted">
                  {plant.species} · {plant.location}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => markPlantWatered(plant.id)}>
                  <Droplets className="h-3.5 w-3.5" />
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Remove ${plant.name}?`)) deletePlant(plant.id)
                  }}
                  aria-label={`Delete ${plant.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-charcoal-muted hover:text-terracotta cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <PlantFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialPlant={editing}
        onSave={(vals) => {
          if (editing) {
            updatePlant(editing.id, {
              ...vals,
              scientificName: vals.scientificName || vals.species,
            })
          } else {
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
              careInstructions: vals.careInstructions || 'Water when top 2 inches of soil dry.',
              health: vals.health,
              healthNote: vals.healthNote,
            })
          }
        }}
      />
    </div>
  )
}
