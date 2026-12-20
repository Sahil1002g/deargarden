export type HealthStatus = 'thriving' | 'good' | 'attention' | 'critical'
export type EnvironmentType = 'indoor' | 'outdoor'
export type SunlightLevel = 'low' | 'medium' | 'bright-indirect' | 'direct'
export type HumidityLevel = 'low' | 'moderate' | 'high'

export type TaskType =
  | 'watering'
  | 'fertilizing'
  | 'pruning'
  | 'repotting'
  | 'cleaning'
  | 'maintenance'

export interface User {
  id: string
  name: string
  email: string
  avatarUrl?: string
  location?: string
  experienceLevel: 'beginner' | 'intermediate' | 'enthusiast'
  createdAt: string
}

export interface PlantPhoto {
  id: string
  plantId: string
  url: string
  caption?: string
  takenAt: string
}

export interface PlantActivity {
  id: string
  plantId: string
  type: TaskType | 'note' | 'photo' | 'diagnosis' | 'added'
  title: string
  note?: string
  createdAt: string
}

export interface GrowthEntry {
  id: string
  date: string
  heightCm: number
  note?: string
}

export interface Plant {
  id: string
  name: string
  species: string
  scientificName: string
  imageUrl: string
  environment: EnvironmentType
  location: string
  dateAdded: string
  wateringFrequencyDays: number
  sunlight: SunlightLevel
  humidity: HumidityLevel
  temperatureRange: string
  soilPreference: string
  fertilizerNote: string
  careInstructions: string
  lastWateredAt: string
  nextWateringAt: string
  health: HealthStatus
  healthNote?: string
  photos: PlantPhoto[]
  growthHistory: GrowthEntry[]
}

export interface CareTask {
  id: string
  plantId: string
  plantName: string
  type: TaskType
  title: string
  notes?: string
  dueDate: string
  completed: boolean
  completedAt?: string
  recurringDays?: number
}

export interface AppNotification {
  id: string
  title: string
  message: string
  type: 'watering' | 'fertilizing' | 'task' | 'alert' | 'tip'
  read: boolean
  plantId?: string
  createdAt: string
}

export interface DiscoveryPlant {
  id: string
  name: string
  scientificName: string
  category:
    | 'indoor'
    | 'outdoor'
    | 'beginner'
    | 'low-maintenance'
    | 'air-purifying'
    | 'seasonal'
  imageUrl: string
  sunlight: SunlightLevel
  wateringFrequencyDays: number
  humidity: HumidityLevel
  temperatureRange: string
  soilPreference: string
  difficulty: 'Easy' | 'Moderate' | 'Expert'
  petSafe: boolean
  summary: string
  careTips: string[]
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  imageUrl?: string
  createdAt: string
}

export interface IdentificationResult {
  name: string
  scientificName: string
  family: string
  confidence: number
  summary: string
  sunlight: SunlightLevel
  wateringFrequencyDays: number
  humidity: HumidityLevel
  soilPreference: string
  temperatureRange: string
  careTips: string[]
}

export interface DiagnosisResult {
  summary: string
  confidenceLabel: 'Low' | 'Moderate' | 'High'
  possibleIssues: {
    title: string
    likelihood: 'Likely' | 'Possible' | 'Less likely'
    description: string
  }[]
  treatmentSteps: string[]
  disclaimer: string
}
