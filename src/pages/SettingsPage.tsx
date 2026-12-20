import { Bell, LogOut, RotateCcw, Save, Shield, User } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/common/Button'
import { useGardenStore } from '@/store/useGardenStore'

export function SettingsPage() {
  const user = useGardenStore((s) => s.user)
  const updateProfile = useGardenStore((s) => s.updateProfile)
  const logout = useGardenStore((s) => s.logout)
  const resetDemoData = useGardenStore((s) => s.resetDemoData)
  const showToast = useGardenStore((s) => s.showToast)
  const navigate = useNavigate()

  const [name, setName] = useState(user?.name ?? '')
  const [location, setLocation] = useState(user?.location ?? '')
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel ?? 'intermediate')
  const [wateringReminders, setWateringReminders] = useState(true)
  const [fertilizingReminders, setFertilizingReminders] = useState(true)
  const [weeklyDigest, setWeeklyDigest] = useState(true)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateProfile({ name, location, experienceLevel })
    showToast('Profile settings saved', 'success')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-up">
      <div>
        <h1 className="text-3xl font-medium text-charcoal sm:text-4xl">Profile &amp; Settings</h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Personalize your DearGarden profile and gentle care reminders.
        </p>
      </div>

      {/* Profile */}
      <form onSubmit={handleSave} className="card-surface p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-soft font-display text-xl font-semibold text-forest">
            {(name || 'M').slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-medium text-charcoal flex items-center gap-2">
              <User className="h-4.5 w-4.5 text-forest" />
              Account profile
            </h2>
            <p className="text-xs text-charcoal-muted">{user?.email}</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal">Location / climate</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-charcoal">Gardening experience</label>
            <select
              value={experienceLevel}
              onChange={(e) =>
                setExperienceLevel(e.target.value as 'beginner' | 'intermediate' | 'enthusiast')
              }
              className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            >
              <option value="beginner">Beginner — just starting out</option>
              <option value="intermediate">Intermediate — growing steadily</option>
              <option value="enthusiast">Enthusiast — full indoor jungle</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit">
            <Save className="h-4 w-4" />
            Save profile
          </Button>
        </div>
      </form>

      {/* Reminders */}
      <section className="card-surface p-6 space-y-4">
        <h2 className="text-xl font-medium text-charcoal flex items-center gap-2">
          <Bell className="h-4.5 w-4.5 text-forest" />
          Care reminders
        </h2>
        <div className="divide-y divide-charcoal/7">
          <ToggleRow
            label="Watering reminders"
            desc="Friendly morning nudges when a plant is due for water."
            checked={wateringReminders}
            onChange={setWateringReminders}
          />
          <ToggleRow
            label="Fertilizing & pruning alerts"
            desc="Seasonal reminders for feeding and light trimming."
            checked={fertilizingReminders}
            onChange={setFertilizingReminders}
          />
          <ToggleRow
            label="Weekly garden digest"
            desc="A Sunday summary of completed care and plant health."
            checked={weeklyDigest}
            onChange={setWeeklyDigest}
          />
        </div>
      </section>

      {/* Security / Session */}
      <section className="card-surface p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-medium text-charcoal flex items-center gap-2">
            <Shield className="h-4.5 w-4.5 text-forest" />
            Local storage &amp; session
          </h2>
          <p className="mt-0.5 text-xs text-charcoal-muted">
            All plants, tasks, notes, and chat history are saved locally in your browser&apos;s localStorage.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              if (window.confirm('Reset all plants, tasks, and notes back to the default dummy data?')) {
                resetDemoData()
              }
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset demo data
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              logout()
              navigate('/login')
            }}
          >
            <LogOut className="h-4 w-4" />
            Log out
          </Button>
        </div>
      </section>
    </div>
  )
}

function ToggleRow({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string
  desc: string
  checked: boolean
  onChange: (val: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0">
      <div>
        <p className="text-sm font-semibold text-charcoal">{label}</p>
        <p className="text-xs text-charcoal-muted">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6.5 w-11.5 shrink-0 rounded-full transition-colors cursor-pointer ${
          checked ? 'bg-forest' : 'bg-charcoal/20'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5.5 w-5.5 rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}
