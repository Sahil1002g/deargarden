import { Camera, CheckCircle2, Droplets, Loader2, Plus, Sparkles, Sun, Upload } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, sunlightLabel } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { PLANT_IMAGES } from '@/data/mockData'
import { identifyPlantFromImage } from '@/services/aiService'
import { useGardenStore } from '@/store/useGardenStore'
import type { IdentificationResult } from '@/types'

export function IdentifyPage() {
  const addPlant = useGardenStore((s) => s.addPlant)
  const navigate = useNavigate()

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<IdentificationResult | null>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setResult(null)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setPreviewUrl(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const runIdentify = async () => {
    if (!previewUrl) return
    setLoading(true)
    try {
      const res = await identifyPlantFromImage(fileName)
      setResult(res)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToGarden = () => {
    if (!result) return
    const created = addPlant({
      name: result.name.split(' ')[0],
      species: result.name,
      scientificName: result.scientificName,
      imageUrl: previewUrl ?? PLANT_IMAGES.monstera,
      environment: 'indoor',
      location: 'Living Room',
      wateringFrequencyDays: result.wateringFrequencyDays,
      sunlight: result.sunlight,
      humidity: result.humidity,
      temperatureRange: result.temperatureRange,
      soilPreference: result.soilPreference,
      fertilizerNote: 'Balanced liquid fertilizer monthly during growing season.',
      careInstructions: result.careTips.join(' '),
      health: 'good',
    })
    navigate(`/garden/${created.id}`)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-up">
      <div>
        <h1 className="text-3xl font-medium text-charcoal sm:text-4xl">Plant Identification</h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Upload or snap a leaf photo to discover species details and care guidance.
        </p>
      </div>

      <div className="grid gap-4">
        {/* Upload Card */}
        <div className="card-surface p-6 flex flex-col justify-between gap-5">
          {previewUrl ? (
            <div className="relative overflow-hidden rounded-2xl border border-charcoal/10">
              <img src={previewUrl} alt="Selected plant" className="h-72 w-full object-cover" />
              <label className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/95 px-3 py-2 text-xs font-semibold text-charcoal shadow-sm hover:bg-white">
                <Upload className="h-3.5 w-3.5" />
                Change photo
                <input type="file" accept="image/*" capture="environment" onChange={handleFile} className="sr-only" />
              </label>
            </div>
          ) : (
            <label className="flex h-72 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-forest/25 bg-sage-soft/35 p-6 text-center transition-colors hover:bg-sage-soft/60">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-forest shadow-xs">
                <Camera className="h-7 w-7" />
              </div>
              <p className="text-sm font-semibold text-charcoal">Upload or take a photo</p>
              <p className="mt-1 max-w-xs text-xs text-charcoal-muted">
                Clear daylight photos showing leaf shape and texture give the best match.
              </p>
              <input type="file" accept="image/*" capture="environment" onChange={handleFile} className="sr-only" />
            </label>
          )}

          <div className="space-y-3">
            <Button
              size="lg"
              className="w-full"
              disabled={!previewUrl || loading}
              onClick={runIdentify}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Identifying leaf...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Identify this plant
                </>
              )}
            </Button>

            <div className="flex items-center justify-center gap-2 text-xs text-charcoal-muted">
              <span>Or try a sample:</span>
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl(PLANT_IMAGES.monstera)
                  setFileName('monstera.jpg')
                  setResult(null)
                }}
                className="font-semibold text-forest hover:underline cursor-pointer"
              >
                Monstera
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl(PLANT_IMAGES.snakePlant)
                  setFileName('snake-plant.jpg')
                  setResult(null)
                }}
                className="font-semibold text-forest hover:underline cursor-pointer"
              >
                Snake Plant
              </button>
            </div>
          </div>
        </div>

        {/* Result Card */}
        <div className="card-surface p-6 flex flex-col justify-center">
          {!result ? (
            <div className="py-10 text-center">
              <Sparkles className="mx-auto mb-3 h-10 w-10 text-sage" />
              <h2 className="text-xl font-medium text-charcoal">Ready to identify</h2>
              <p className="mt-1.5 text-sm text-charcoal-muted">
                Once you upload a photo, we&apos;ll show the predicted species, family classification, and beginner-friendly care steps.
              </p>
            </div>
          ) : (
            <div className="space-y-5 animate-fade-up">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-forest">
                    {result.family}
                  </p>
                  <h2 className="mt-0.5 text-3xl font-medium text-charcoal">{result.name}</h2>
                  <p className="text-sm italic text-charcoal-muted">{result.scientificName}</p>
                </div>
                <Badge tone="green">{Math.round(result.confidence * 100)}% match</Badge>
              </div>

              <p className="text-sm leading-relaxed text-charcoal/90">{result.summary}</p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-cream p-3">
                  <Droplets className="mb-1 h-4 w-4 text-water" />
                  <p className="text-charcoal-muted">Watering</p>
                  <p className="font-semibold text-charcoal">Every {result.wateringFrequencyDays} days</p>
                </div>
                <div className="rounded-2xl bg-cream p-3">
                  <Sun className="mb-1 h-4 w-4 text-[#c99626]" />
                  <p className="text-charcoal-muted">Sunlight</p>
                  <p className="font-semibold text-charcoal">{sunlightLabel(result.sunlight)}</p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-charcoal">Quick care tips</p>
                <ul className="space-y-1.5 text-xs text-charcoal-muted">
                  {result.careTips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button size="lg" className="w-full" onClick={handleAddToGarden}>
                <Plus className="h-4 w-4" />
                Add to My Garden
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
