import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AssistantPage } from '@/pages/AssistantPage'
import { AuthPage } from '@/pages/AuthPage'
import { CareCalendarPage } from '@/pages/CareCalendarPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { DiagnosePage } from '@/pages/DiagnosePage'
import { DiscoveryPage } from '@/pages/DiscoveryPage'
import { IdentifyPage } from '@/pages/IdentifyPage'
import { MyGardenPage } from '@/pages/MyGardenPage'
import { PlantDetailsPage } from '@/pages/PlantDetailsPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { useGardenStore } from '@/store/useGardenStore'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
  },
})

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useGardenStore((s) => s.isAuthenticated)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/signup" element={<AuthPage initialMode="signup" />} />

          <Route
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<DashboardPage />} />
            <Route path="/garden" element={<MyGardenPage />} />
            <Route path="/garden/:id" element={<PlantDetailsPage />} />
            <Route path="/discover" element={<DiscoveryPage />} />
            <Route path="/calendar" element={<CareCalendarPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/identify" element={<IdentifyPage />} />
            <Route path="/diagnose" element={<DiagnosePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
