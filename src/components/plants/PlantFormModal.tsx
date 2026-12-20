import { zodResolver } from '@hookform/resolvers/zod'
import { Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { PlantImage } from '@/components/common/PlantImage'
import { PLANT_IMAGES } from '@/data/mockData'
import type { Plant } from '@/types'
import { cn } from '@/utils/cn'

const plantSchema = z.object({
  name: z.string().min(1, 'Give your plant a friendly name'),
  species: z.string().min(1, 'Species is required'),
  scientificName: z.string().optional(),
  environment: z.enum(['indoor', 'outdoor']),
  location: z.string().min(1, 'Where does this plant live?'),
  wateringFrequencyDays: z.coerce.number().min(1).max(60),
  sunlight: z.enum(['low', 'medium', 'bright-indirect', 'direct']),
  humidity: z.enum(['low', 'moderate', 'high']),
  temperatureRange: z.string().min(1),
  soilPreference: z.string().min(1),
  fertilizerNote: z.string().optional(),
  careInstructions: z.string().optional(),
  health: z.enum(['thriving', 'good', 'attention', 'critical']),
  healthNote: z.string().optional(),
})

export type PlantFormValues = z.infer<typeof plantSchema>

const PRESET_GALLERY = [
  PLANT_IMAGES.monstera,
  PLANT_IMAGES.pothos,
  PLANT_IMAGES.snakePlant,
  PLANT_IMAGES.fiddleLeaf,
  PLANT_IMAGES.calathea,
  PLANT_IMAGES.lavender,
  PLANT_IMAGES.peaceLily,
  PLANT_IMAGES.zzPlant,
]

export function PlantFormModal({
  open,
  onClose,
  onSave,
  initialPlant,
}: {
  open: boolean
  onClose: () => void
  onSave: (values: PlantFormValues & { imageUrl: string }) => void
  initialPlant?: Plant | null
}) {
  const [imageUrl, setImageUrl] = useState<string>(initialPlant?.imageUrl ?? PRESET_GALLERY[0])

  const form = useForm<PlantFormValues>({
    resolver: zodResolver(plantSchema) as never,
    defaultValues: {
      name: '',
      species: '',
      scientificName: '',
      environment: 'indoor',
      location: 'Living Room Window',
      wateringFrequencyDays: 7,
      sunlight: 'bright-indirect',
      humidity: 'moderate',
      temperatureRange: '18–26°C (65–80°F)',
      soilPreference: 'Well-draining indoor potting mix',
      fertilizerNote: 'Feed monthly with diluted organic fertilizer in spring & summer.',
      careInstructions: 'Water thoroughly when the top 2 inches of soil feel dry.',
      health: 'good',
      healthNote: '',
    },
  })

  useEffect(() => {
    if (!open) return
    if (initialPlant) {
      setImageUrl(initialPlant.imageUrl)
      form.reset({
        name: initialPlant.name,
        species: initialPlant.species,
        scientificName: initialPlant.scientificName,
        environment: initialPlant.environment,
        location: initialPlant.location,
        wateringFrequencyDays: initialPlant.wateringFrequencyDays,
        sunlight: initialPlant.sunlight,
        humidity: initialPlant.humidity,
        temperatureRange: initialPlant.temperatureRange,
        soilPreference: initialPlant.soilPreference,
        fertilizerNote: initialPlant.fertilizerNote,
        careInstructions: initialPlant.careInstructions,
        health: initialPlant.health,
        healthNote: initialPlant.healthNote ?? '',
      })
    } else {
      setImageUrl(PRESET_GALLERY[0])
      form.reset({
        name: '',
        species: '',
        scientificName: '',
        environment: 'indoor',
        location: 'Living Room Window',
        wateringFrequencyDays: 7,
        sunlight: 'bright-indirect',
        humidity: 'moderate',
        temperatureRange: '18–26°C (65–80°F)',
        soilPreference: 'Well-draining indoor potting mix',
        fertilizerNote: 'Feed monthly with diluted organic fertilizer in spring & summer.',
        careInstructions: 'Water thoroughly when the top 2 inches of soil feel dry.',
        health: 'good',
        healthNote: '',
      })
    }
  }, [open, initialPlant, form])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialPlant ? `Edit ${initialPlant.name}` : 'Add a new plant'}
      description="Capture your plant's home, photo, and care rhythm."
      className="max-w-2xl"
    >
      <form
        onSubmit={form.handleSubmit((vals) => {
          onSave({ ...vals, imageUrl })
          onClose()
        })}
        className="space-y-5"
      >
        {/* Photo Picker */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-charcoal">Plant photograph</label>
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <PlantImage
              src={imageUrl}
              alt="Plant preview"
              className="h-20 w-20 rounded-2xl border border-charcoal/10 shrink-0"
            />
            <div className="flex-1 space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-forest/35 bg-sage-soft/45 px-3.5 py-2 text-xs font-semibold text-forest hover:bg-sage-soft">
                <Upload className="h-3.5 w-3.5" />
                Upload photo
                <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_GALLERY.map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setImageUrl(url)}
                    className={cn(
                      'h-8 w-8 overflow-hidden rounded-lg border-2 cursor-pointer transition-transform',
                      imageUrl === url ? 'border-forest scale-105' : 'border-transparent opacity-75 hover:opacity-100',
                    )}
                  >
                    <img src={url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Nickname *</label>
            <input
              {...form.register('name')}
              placeholder="e.g., Milo"
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
            {form.formState.errors.name && (
              <p className="mt-1 text-xs text-terracotta">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Species *</label>
            <input
              {...form.register('species')}
              placeholder="e.g., Monstera Deliciosa"
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
            {form.formState.errors.species && (
              <p className="mt-1 text-xs text-terracotta">{form.formState.errors.species.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Scientific name</label>
            <input
              {...form.register('scientificName')}
              placeholder="e.g., Monstera deliciosa"
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Location *</label>
            <input
              {...form.register('location')}
              placeholder="e.g., Bedroom Window"
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Environment</label>
            <select
              {...form.register('environment')}
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            >
              <option value="indoor">Indoor</option>
              <option value="outdoor">Outdoor</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">
              Water every (days)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              {...form.register('wateringFrequencyDays')}
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Sunlight</label>
            <select
              {...form.register('sunlight')}
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            >
              <option value="low">Low light</option>
              <option value="medium">Medium light</option>
              <option value="bright-indirect">Bright indirect</option>
              <option value="direct">Full direct sun</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Humidity</label>
            <select
              {...form.register('humidity')}
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            >
              <option value="low">Low</option>
              <option value="moderate">Moderate</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Health status</label>
            <select
              {...form.register('health')}
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            >
              <option value="thriving">Thriving</option>
              <option value="good">Good</option>
              <option value="attention">Needs attention</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Temperature</label>
            <input
              {...form.register('temperatureRange')}
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal">Soil preference</label>
          <input
            {...form.register('soilPreference')}
            className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal">Care instructions</label>
          <textarea
            rows={2}
            {...form.register('careInstructions')}
            className="w-full rounded-xl border border-charcoal/15 bg-cream/40 p-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{initialPlant ? 'Save changes' : 'Add to My Garden'}</Button>
        </div>
      </form>
    </Modal>
  )
}
