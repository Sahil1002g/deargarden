import { addDays } from 'date-fns'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  DEFAULT_USER,
  INITIAL_ACTIVITIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PLANTS,
  INITIAL_TASKS,
} from '@/data/mockData'
import type {
  AppNotification,
  CareTask,
  ChatMessage,
  Plant,
  PlantActivity,
  TaskType,
  User,
} from '@/types'

interface GardenState {
  user: User | null
  isAuthenticated: boolean
  plants: Plant[]
  tasks: CareTask[]
  activities: PlantActivity[]
  notifications: AppNotification[]
  chatMessages: ChatMessage[]
  toast: { id: string; message: string; tone?: 'success' | 'info' | 'warn' } | null

  // Auth actions
  login: (email: string, name?: string) => void
  signup: (name: string, email: string, location?: string) => void
  logout: () => void
  updateProfile: (patch: Partial<User>) => void

  // Plant actions
  addPlant: (plant: Omit<Plant, 'id' | 'dateAdded' | 'lastWateredAt' | 'nextWateringAt' | 'photos' | 'growthHistory'>) => Plant
  updatePlant: (id: string, patch: Partial<Plant>) => void
  deletePlant: (id: string) => void
  markPlantWatered: (id: string, note?: string) => void
  addPlantNote: (id: string, title: string, note: string) => void
  addPlantPhoto: (id: string, url: string, caption?: string) => void
  addGrowthEntry: (id: string, heightCm: number, note?: string) => void

  // Task actions
  addTask: (task: Omit<CareTask, 'id' | 'completed'>) => void
  toggleTaskComplete: (id: string) => void
  rescheduleTask: (id: string, dueDate: string) => void
  deleteTask: (id: string) => void

  // Notification actions
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  addNotification: (n: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => void

  // Chat actions
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'createdAt'>) => void
  clearChat: () => void

  // UI feedback
  showToast: (message: string, tone?: 'success' | 'info' | 'warn') => void
  clearToast: () => void
  resetDemoData: () => void
}

const uid = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

const WELCOME_CHAT: ChatMessage = {
  id: 'msg_welcome',
  role: 'assistant',
  content:
    "Hi Maya! I'm **DearGarden Assistant**, your plant care companion. I can see you have 6 plants in your garden — including **Fiona** (Fiddle Leaf Fig), who's slightly overdue for watering. Ask me anything about watering, light, pests, or upload a photo for a gentle check-up!",
  createdAt: new Date().toISOString(),
}

export const useGardenStore = create<GardenState>()(
  persist(
    (set, get) => ({
      user: DEFAULT_USER,
      isAuthenticated: true,
      plants: INITIAL_PLANTS,
      tasks: INITIAL_TASKS,
      activities: INITIAL_ACTIVITIES,
      notifications: INITIAL_NOTIFICATIONS,
      chatMessages: [WELCOME_CHAT],
      toast: null,

      login: (email, name) =>
        set((state) => ({
          isAuthenticated: true,
          user: {
            ...(state.user ?? DEFAULT_USER),
            email,
            name: name || state.user?.name || email.split('@')[0],
          },
        })),

      signup: (name, email, location) =>
        set({
          isAuthenticated: true,
          user: {
            id: uid('usr'),
            name,
            email,
            location: location || 'My Home Garden',
            experienceLevel: 'beginner',
            createdAt: new Date().toISOString(),
          },
        }),

      logout: () => set({ isAuthenticated: false }),

      updateProfile: (patch) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...patch } : null,
        })),

      addPlant: (input) => {
        const now = new Date()
        const newPlant: Plant = {
          ...input,
          id: uid('plt'),
          dateAdded: now.toISOString(),
          lastWateredAt: now.toISOString(),
          nextWateringAt: addDays(now, input.wateringFrequencyDays).toISOString(),
          photos: [
            {
              id: uid('ph'),
              plantId: '',
              url: input.imageUrl,
              caption: 'Added to My Garden',
              takenAt: now.toISOString(),
            },
          ],
          growthHistory: [{ id: uid('gr'), date: now.toISOString(), heightCm: 30, note: 'First entry' }],
        }
        newPlant.photos[0].plantId = newPlant.id

        const wateringTask: CareTask = {
          id: uid('tsk'),
          plantId: newPlant.id,
          plantName: newPlant.name,
          type: 'watering',
          title: `Water ${newPlant.name} (${newPlant.species})`,
          notes: `Scheduled every ${newPlant.wateringFrequencyDays} days.`,
          dueDate: newPlant.nextWateringAt,
          completed: false,
          recurringDays: newPlant.wateringFrequencyDays,
        }

        const activity: PlantActivity = {
          id: uid('act'),
          plantId: newPlant.id,
          type: 'added',
          title: `Added ${newPlant.name} to My Garden`,
          note: `Placed in ${newPlant.location}.`,
          createdAt: now.toISOString(),
        }

        set((state) => ({
          plants: [newPlant, ...state.plants],
          tasks: [wateringTask, ...state.tasks],
          activities: [activity, ...state.activities],
        }))
        get().showToast(`${newPlant.name} joined your garden!`, 'success')
        return newPlant
      },

      updatePlant: (id, patch) =>
        set((state) => ({
          plants: state.plants.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),

      deletePlant: (id) => {
        const plant = get().plants.find((p) => p.id === id)
        set((state) => ({
          plants: state.plants.filter((p) => p.id !== id),
          tasks: state.tasks.filter((t) => t.plantId !== id),
          activities: state.activities.filter((a) => a.plantId !== id),
        }))
        if (plant) get().showToast(`Removed ${plant.name} from My Garden`, 'info')
      },

      markPlantWatered: (id, note) => {
        const plant = get().plants.find((p) => p.id === id)
        if (!plant) return
        const now = new Date()
        const next = addDays(now, plant.wateringFrequencyDays)

        set((state) => ({
          plants: state.plants.map((p) =>
            p.id === id
              ? {
                  ...p,
                  lastWateredAt: now.toISOString(),
                  nextWateringAt: next.toISOString(),
                  health: p.health === 'attention' ? 'good' : p.health,
                }
              : p,
          ),
          tasks: state.tasks.map((t) =>
            t.plantId === id && t.type === 'watering' && !t.completed
              ? { ...t, completed: true, completedAt: now.toISOString() }
              : t,
          ),
          activities: [
            {
              id: uid('act'),
              plantId: id,
              type: 'watering',
              title: `Watered ${plant.name}`,
              note: note || `Next watering scheduled in ${plant.wateringFrequencyDays} days.`,
              createdAt: now.toISOString(),
            },
            ...state.activities,
          ],
        }))
        get().showToast(`${plant.name} watered — next due in ${plant.wateringFrequencyDays}d`, 'success')
      },

      addPlantNote: (id, title, note) => {
        const activity: PlantActivity = {
          id: uid('act'),
          plantId: id,
          type: 'note',
          title,
          note,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ activities: [activity, ...state.activities] }))
        get().showToast('Care note saved', 'success')
      },

      addPlantPhoto: (id, url, caption) => {
        const now = new Date().toISOString()
        const photo = { id: uid('ph'), plantId: id, url, caption, takenAt: now }
        const activity: PlantActivity = {
          id: uid('act'),
          plantId: id,
          type: 'photo',
          title: 'Added a new photo',
          note: caption,
          createdAt: now,
        }
        set((state) => ({
          plants: state.plants.map((p) =>
            p.id === id ? { ...p, photos: [photo, ...p.photos], imageUrl: url } : p,
          ),
          activities: [activity, ...state.activities],
        }))
        get().showToast('Photo added to gallery', 'success')
      },

      addGrowthEntry: (id, heightCm, note) => {
        const entry = { id: uid('gr'), date: new Date().toISOString(), heightCm, note }
        set((state) => ({
          plants: state.plants.map((p) =>
            p.id === id ? { ...p, growthHistory: [...p.growthHistory, entry] } : p,
          ),
        }))
        get().showToast('Growth logged', 'success')
      },

      addTask: (task) => {
        const newTask: CareTask = { ...task, id: uid('tsk'), completed: false }
        set((state) => ({ tasks: [newTask, ...state.tasks] }))
        get().showToast(`Scheduled "${task.title}"`, 'success')
      },

      toggleTaskComplete: (id) => {
        const target = get().tasks.find((t) => t.id === id)
        if (!target) return
        const now = new Date()
        const nextCompleted = !target.completed

        set((state) => {
          const updatedTasks = state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  completed: nextCompleted,
                  completedAt: nextCompleted ? now.toISOString() : undefined,
                }
              : t,
          )

          const newActivities = nextCompleted
            ? [
                {
                  id: uid('act'),
                  plantId: target.plantId,
                  type: target.type as TaskType,
                  title: `Completed: ${target.title}`,
                  note: target.notes,
                  createdAt: now.toISOString(),
                },
                ...state.activities,
              ]
            : state.activities

          const updatedPlants =
            nextCompleted && target.type === 'watering'
              ? state.plants.map((p) =>
                  p.id === target.plantId
                    ? {
                        ...p,
                        lastWateredAt: now.toISOString(),
                        nextWateringAt: addDays(now, p.wateringFrequencyDays).toISOString(),
                      }
                    : p,
                )
              : state.plants

          return { tasks: updatedTasks, activities: newActivities, plants: updatedPlants }
        })
      },

      rescheduleTask: (id, dueDate) => {
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, dueDate } : t)),
        }))
        get().showToast('Task rescheduled', 'info')
      },

      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      addNotification: (n) =>
        set((state) => ({
          notifications: [
            { ...n, id: uid('ntf'), read: false, createdAt: new Date().toISOString() },
            ...state.notifications,
          ],
        })),

      addChatMessage: (msg) =>
        set((state) => ({
          chatMessages: [
            ...state.chatMessages,
            { ...msg, id: uid('msg'), createdAt: new Date().toISOString() },
          ],
        })),

      clearChat: () => set({ chatMessages: [WELCOME_CHAT] }),

      showToast: (message, tone = 'success') => {
        const id = uid('tst')
        set({ toast: { id, message, tone } })
        setTimeout(() => {
          if (get().toast?.id === id) set({ toast: null })
        }, 3200)
      },

      clearToast: () => set({ toast: null }),

      resetDemoData: () => {
        set({
          user: DEFAULT_USER,
          isAuthenticated: true,
          plants: INITIAL_PLANTS,
          tasks: INITIAL_TASKS,
          activities: INITIAL_ACTIVITIES,
          notifications: INITIAL_NOTIFICATIONS,
          chatMessages: [WELCOME_CHAT],
        })
        get().showToast('Demo data restored to defaults', 'info')
      },
    }),
    {
      name: 'deargarden-store-v1',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        plants: state.plants,
        tasks: state.tasks,
        activities: state.activities,
        notifications: state.notifications,
        chatMessages: state.chatMessages,
      }),
    },
  ),
)
