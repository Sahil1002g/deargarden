import { AlertTriangle, Loader2, ShieldCheck, Stethoscope, Upload } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { diagnosePlantHealth } from '@/services/aiService'
import type { DiagnosisResult } from '@/types'

export function DiagnosePage() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [symptoms, setSymptoms] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<DiagnosisResult | null>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setResult(null)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setPreviewUrl(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const runDiagnosis = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!previewUrl && !symptoms.trim()) return
    setLoading(true)
    try {
      const res = await diagnosePlantHealth(symptoms)
      setResult(res)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-up">
      <div>
        <h1 className="text-3xl font-medium text-charcoal sm:text-4xl">Plant Health Diagnosis</h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Upload a photo of stressed leaves and describe what you notice for calm, practical troubleshooting.
        </p>
      </div>

      <div className="rounded-2xl border border-sun/60 bg-sun-soft/75 p-4 text-xs text-[#7d5b12] flex items-start gap-3">
        <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          AI-generated health observations are suggestions to help you inspect your plant — never guaranteed facts. When uncertain, isolate affected plants from healthy neighbors and consult a local nursery.
        </p>
      </div>

      <div className="grid gap-4">
        <form onSubmit={runDiagnosis} className="card-surface p-6 space-y-4">
          {previewUrl ? (
            <div className="relative overflow-hidden rounded-2xl border border-charcoal/10">
              <img src={previewUrl} alt="Leaf to check" className="h-56 w-full object-cover" />
              <label className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-semibold text-charcoal shadow-xs">
                <Upload className="h-3.5 w-3.5" />
                Replace
                <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
              </label>
            </div>
          ) : (
            <label className="flex h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-forest/25 bg-sage-soft/35 p-6 text-center hover:bg-sage-soft/60">
              <Stethoscope className="mb-2 h-9 w-9 text-forest" />
              <p className="text-sm font-semibold text-charcoal">Upload a photo of the plant</p>
              <p className="mt-1 text-xs text-charcoal-muted">Close-ups of spots, yellowing, or edges work best.</p>
              <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
            </label>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-charcoal">
              What symptoms are you seeing?
            </label>
            <textarea
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g., Lower leaves have crispy brown tips and slight curling over the past week..."
              className="w-full rounded-xl border border-charcoal/15 bg-cream/40 p-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={loading || (!previewUrl && !symptoms.trim())}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing symptoms...
              </>
            ) : (
              'Analyze plant health'
            )}
          </Button>
        </form>

        <div className="card-surface p-6">
          {!result ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <ShieldCheck className="mb-3 h-10 w-10 text-sage" />
              <h2 className="text-xl font-medium text-charcoal">No diagnosis yet</h2>
              <p className="mt-1.5 text-sm text-charcoal-muted">
                Share a photo or describe a symptom to see possible causes and gentle recovery steps.
              </p>
            </div>
          ) : (
            <div className="space-y-5 animate-fade-up">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-2xl font-medium text-charcoal">Possible observations</h2>
                <Badge tone="amber">Confidence: {result.confidenceLabel}</Badge>
              </div>
              <p className="text-sm leading-relaxed text-charcoal/90">{result.summary}</p>

              <div className="space-y-2.5">
                {result.possibleIssues.map((issue) => (
                  <div key={issue.title} className="rounded-2xl bg-cream/70 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-charcoal">{issue.title}</p>
                      <Badge
                        tone={
                          issue.likelihood === 'Likely'
                            ? 'amber'
                            : issue.likelihood === 'Possible'
                              ? 'blue'
                              : 'neutral'
                        }
                      >
                        {issue.likelihood}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-charcoal-muted">{issue.description}</p>
                  </div>
                ))}
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-charcoal">Recommended next steps</p>
                <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-charcoal-muted">
                  {result.treatmentSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <p className="rounded-xl bg-cream p-3 text-[11px] italic text-charcoal-muted">
                {result.disclaimer}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
