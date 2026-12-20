import { Droplets, Heart, Plus, Search, Sun } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge, sunlightLabel } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { PlantImage } from '@/components/common/PlantImage'
import { DISCOVERY_PLANTS } from '@/data/mockData'
import { useGardenStore } from '@/store/useGardenStore'
import type { DiscoveryPlant } from '@/types'
import { cn } from '@/utils/cn'

const CATEGORIES = [
  { id: 'all', label: 'All plants' },
  { id: 'indoor', label: 'Indoor' },
  { id: 'outdoor', label: 'Outdoor' },
  { id: 'beginner', label: 'Beginner-friendly' },
  { id: 'low-maintenance', label: 'Low-maintenance' },
  { id: 'air-purifying', label: 'Air-purifying' },
  { id: 'seasonal', label: 'Seasonal picks' },
] as const

export function DiscoveryPage() {
  const addPlant = useGardenStore((s) => s.addPlant)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [selected, setSelected] = useState<DiscoveryPlant | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return DISCOVERY_PLANTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (q && !`${p.name} ${p.scientificName} ${p.summary}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [query, category])

  const handleAdd = (p: DiscoveryPlant) => {
    addPlant({
      name: p.name.split(' ')[0],
      species: p.name,
      scientificName: p.scientificName,
      imageUrl: p.imageUrl,
      environment: p.category === 'outdoor' ? 'outdoor' : 'indoor',
      location: p.category === 'outdoor' ? 'Patio' : 'Living Room',
      wateringFrequencyDays: p.wateringFrequencyDays,
      sunlight: p.sunlight,
      humidity: p.humidity,
      temperatureRange: p.temperatureRange,
      soilPreference: p.soilPreference,
      fertilizerNote: 'Feed lightly during active spring & summer growth.',
      careInstructions: p.careTips.join(' '),
      health: 'good',
    })
    setSelected(null)
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-medium text-charcoal sm:text-4xl">Plant Discovery</h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            Curated botanical companions matched to your light, space, and rhythm.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plants..."
            className="h-10 w-full rounded-xl border border-charcoal/12 bg-white pl-10 pr-3 text-sm focus:border-forest focus:outline-none"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition-colors',
              category === c.id
                ? 'bg-forest text-white shadow-xs'
                : 'border border-charcoal/10 bg-white text-charcoal-muted hover:bg-sage-soft/60 hover:text-forest',
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-3">
        {filtered.map((plant) => (
          <article
            key={plant.id}
            className="card-surface flex flex-col overflow-hidden cursor-pointer"
            onClick={() => setSelected(plant)}
          >
            <div className="relative h-32 overflow-hidden">
              <PlantImage src={plant.imageUrl} alt={plant.name} className="h-full w-full" />
              <div className="absolute left-2 top-2 flex gap-1">
                <Badge className="bg-white/90 px-2 py-0.5 text-[10px]">{plant.difficulty}</Badge>
                {plant.petSafe && (
                  <Badge tone="green" className="bg-sage-soft/95 px-1.5 py-0.5 text-[10px]">
                    <Heart className="h-2.5 w-2.5" />
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex flex-1 flex-col p-3">
              <h2 className="font-display text-base font-medium text-charcoal truncate">{plant.name}</h2>
              <p className="text-[10px] italic text-charcoal-muted truncate">{plant.scientificName}</p>
              <div className="mt-auto pt-2 flex items-center justify-between text-[10px] font-medium text-charcoal-muted border-t border-charcoal/7">
                <span className="flex items-center gap-0.5">
                  <Droplets className="h-3 w-3 text-water" />
                  {plant.wateringFrequencyDays}d
                </span>
                <span className="flex items-center gap-0.5 truncate">
                  <Sun className="h-3 w-3 text-[#c99626]" />
                  {sunlightLabel(plant.sunlight).split(' ')[0]}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
        description={selected?.scientificName}
        className="max-w-xl"
      >
        {selected && (
          <div className="space-y-5">
            <PlantImage
              src={selected.imageUrl}
              alt={selected.name}
              className="h-56 w-full rounded-2xl"
            />
            <p className="text-sm leading-relaxed text-charcoal/90">{selected.summary}</p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-cream p-3">
                <p className="text-charcoal-muted">Watering</p>
                <p className="font-semibold text-charcoal">Every {selected.wateringFrequencyDays} days</p>
              </div>
              <div className="rounded-2xl bg-cream p-3">
                <p className="text-charcoal-muted">Light</p>
                <p className="font-semibold text-charcoal">{sunlightLabel(selected.sunlight)}</p>
              </div>
              <div className="rounded-2xl bg-cream p-3">
                <p className="text-charcoal-muted">Humidity</p>
                <p className="font-semibold text-charcoal capitalize">{selected.humidity}</p>
              </div>
              <div className="rounded-2xl bg-cream p-3">
                <p className="text-charcoal-muted">Temperature</p>
                <p className="font-semibold text-charcoal">{selected.temperatureRange}</p>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-charcoal">Care tips</p>
              <ul className="list-disc space-y-1 pl-4 text-xs text-charcoal-muted">
                {selected.careTips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setSelected(null)}>Close</Button>
              <Button onClick={() => handleAdd(selected)}>
                <Plus className="h-4 w-4" />
                Add to My Garden
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
