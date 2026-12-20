import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { Check, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge, taskTypeMeta } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { useGardenStore } from '@/store/useGardenStore'
import type { TaskType } from '@/types'
import { cn } from '@/utils/cn'
import { formatRelativeDay, isOverdue } from '@/utils/dates'

type ViewMode = 'day' | 'week' | 'month'

export function CareCalendarPage() {
  const plants = useGardenStore((s) => s.plants)
  const tasks = useGardenStore((s) => s.tasks)
  const addTask = useGardenStore((s) => s.addTask)
  const toggleTaskComplete = useGardenStore((s) => s.toggleTaskComplete)
  const rescheduleTask = useGardenStore((s) => s.rescheduleTask)
  const deleteTask = useGardenStore((s) => s.deleteTask)

  const [view, setView] = useState<ViewMode>('week')
  const [tab, setTab] = useState<'upcoming' | 'completed'>('upcoming')
  const [addOpen, setAddOpen] = useState(false)

  const [plantId, setPlantId] = useState(plants[0]?.id ?? '')
  const [taskType, setTaskType] = useState<TaskType>('watering')
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')

  const today = useMemo(() => new Date(), [])

  const calendarDays = useMemo(() => {
    if (view === 'day') return [today]
    if (view === 'week') {
      return eachDayOfInterval({
        start: startOfWeek(today, { weekStartsOn: 1 }),
        end: endOfWeek(today, { weekStartsOn: 1 }),
      })
    }
    return eachDayOfInterval({
      start: startOfWeek(startOfMonth(today), { weekStartsOn: 1 }),
      end: endOfWeek(endOfMonth(today), { weekStartsOn: 1 }),
    })
  }, [view, today])

  const filteredList = useMemo(() => {
    return tasks
      .filter((t) => (tab === 'upcoming' ? !t.completed : t.completed))
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  }, [tasks, tab])

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-medium text-charcoal sm:text-4xl">Care Calendar</h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            Stay ahead of watering, fertilizing, pruning, and repotting.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-charcoal/12 bg-white p-1">
            {(['day', 'week', 'month'] as ViewMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setView(m)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer transition-colors',
                  view === m ? 'bg-forest text-white' : 'text-charcoal-muted hover:text-charcoal',
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            New task
          </Button>
        </div>
      </div>

      {/* Calendar Strip / Grid */}
      <section className="card-surface p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-medium text-charcoal">{format(today, 'MMMM yyyy')}</h2>
          <span className="text-xs font-medium text-charcoal-muted capitalize">
            {view} view
          </span>
        </div>

        <div
          className={cn(
            'grid gap-1.5',
            view === 'day' ? 'grid-cols-1' : view === 'week' ? 'grid-cols-2' : 'grid-cols-7',
          )}
        >
          {calendarDays.map((day) => {
            const dayTasks = tasks.filter((t) => isSameDay(parseISO(t.dueDate), day))
            const isCurrentDay = isSameDay(day, today)
            const inMonth = isSameMonth(day, today)
            return (
              <div
                key={day.toISOString()}
                className={cn(
                  'min-h-24 rounded-2xl border p-2.5 transition-colors',
                  isCurrentDay
                    ? 'border-forest bg-sage-soft/50'
                    : 'border-charcoal/7 bg-cream/35',
                  view === 'month' && !inMonth && 'opacity-45',
                )}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-charcoal-muted">
                    {format(day, 'EEE')}
                  </span>
                  <span
                    className={cn(
                      'flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                      isCurrentDay ? 'bg-forest text-white' : 'text-charcoal',
                    )}
                  >
                    {format(day, 'd')}
                  </span>
                </div>
                <div className="space-y-1">
                  {dayTasks.slice(0, view === 'month' ? 2 : 5).map((t) => (
                    <div
                      key={t.id}
                      className={cn(
                        'truncate rounded-lg px-2 py-1 text-[10px] font-semibold',
                        t.completed
                          ? 'bg-cream-dark text-charcoal-muted line-through'
                          : t.type === 'watering'
                            ? 'bg-water-soft text-water'
                            : t.type === 'fertilizing'
                              ? 'bg-sun-soft text-[#7d5b12]'
                              : 'bg-sage-soft text-forest',
                      )}
                      title={t.title}
                    >
                      {t.plantName}: {t.type}
                    </div>
                  ))}
                  {dayTasks.length > (view === 'month' ? 2 : 5) && (
                    <p className="text-[10px] font-medium text-charcoal-muted pl-1">
                      +{dayTasks.length - (view === 'month' ? 2 : 5)} more
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Task List */}
      <section className="card-surface p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-charcoal/8 pb-3">
          <button
            type="button"
            onClick={() => setTab('upcoming')}
            className={cn(
              'rounded-xl px-4 py-1.5 text-xs font-semibold cursor-pointer',
              tab === 'upcoming'
                ? 'bg-sage-soft text-forest'
                : 'text-charcoal-muted hover:text-charcoal',
            )}
          >
            Upcoming ({tasks.filter((t) => !t.completed).length})
          </button>
          <button
            type="button"
            onClick={() => setTab('completed')}
            className={cn(
              'rounded-xl px-4 py-1.5 text-xs font-semibold cursor-pointer',
              tab === 'completed'
                ? 'bg-sage-soft text-forest'
                : 'text-charcoal-muted hover:text-charcoal',
            )}
          >
            Completed ({tasks.filter((t) => t.completed).length})
          </button>
        </div>

        <div className="space-y-2.5">
          {filteredList.length === 0 ? (
            <p className="py-10 text-center text-sm text-charcoal-muted">
              {tab === 'upcoming'
                ? 'Everything is completed! Enjoy a peaceful moment in your garden.'
                : 'No completed tasks yet.'}
            </p>
          ) : (
            filteredList.map((task) => {
              const meta = taskTypeMeta(task.type)
              const overdue = !task.completed && isOverdue(task.dueDate)
              return (
                <div
                  key={task.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-charcoal/7 bg-cream/40 p-3.5"
                >
                  <button
                    type="button"
                    onClick={() => toggleTaskComplete(task.id)}
                    aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 cursor-pointer transition-colors',
                      task.completed
                        ? 'border-forest bg-forest text-white'
                        : 'border-forest/40 hover:border-forest',
                    )}
                  >
                    {task.completed && <Check className="h-3.5 w-3.5" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={cn(
                          'text-sm font-semibold text-charcoal',
                          task.completed && 'line-through opacity-60',
                        )}
                      >
                        {task.title}
                      </p>
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                      <Badge tone={overdue ? 'red' : 'neutral'}>
                        {formatRelativeDay(task.dueDate)}
                      </Badge>
                    </div>
                    {task.notes && (
                      <p className="mt-0.5 text-xs text-charcoal-muted">{task.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!task.completed && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          rescheduleTask(task.id, addDays(parseISO(task.dueDate), 1).toISOString())
                        }
                      >
                        +1 day
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete task"
                      className="rounded-lg p-1.5 text-charcoal-muted hover:bg-terracotta-soft hover:text-terracotta cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Schedule a care task">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            const chosen = plants.find((p) => p.id === plantId) ?? plants[0]
            if (!chosen) return
            addTask({
              plantId: chosen.id,
              plantName: chosen.name,
              type: taskType,
              title: title.trim() || `${taskType} for ${chosen.name}`,
              notes: notes.trim() || undefined,
              dueDate: new Date(`${dueDate}T09:00:00`).toISOString(),
            })
            setTitle('')
            setNotes('')
            setAddOpen(false)
          }}
        >
          <select
            value={plantId}
            onChange={(e) => setPlantId(e.target.value)}
            className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm"
          >
            {plants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.species})
              </option>
            ))}
          </select>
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
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Optional notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-charcoal/15 bg-cream/40 p-3 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Schedule task</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
