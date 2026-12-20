import {
  Bell,
  Compass,
  LayoutDashboard,
  Leaf,
  MessageCircleHeart,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/common/Logo'
import { Toast } from '@/components/common/Toast'
import { useGardenStore } from '@/store/useGardenStore'
import { cn } from '@/utils/cn'

const bottomNav = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/garden', label: 'My Garden', icon: Leaf },
  { to: '/discover', label: 'Explore', icon: Compass },
  { to: '/assistant', label: 'Assistant', icon: MessageCircleHeart },
  { to: '/settings', label: 'Profile', icon: User },
]

export function AppShell() {
  const user = useGardenStore((s) => s.user)
  const notifications = useGardenStore((s) => s.notifications)
  const markNotificationRead = useGardenStore((s) => s.markNotificationRead)
  const markAllNotificationsRead = useGardenStore((s) => s.markAllNotificationsRead)
  const navigate = useNavigate()
  const [notifOpen, setNotifOpen] = useState(false)

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="phone-stage">
      <div className="phone-frame">
        {/* Decorative notch pill visible only in desktop 9:16 preview */}
        <div className="hidden min-[520px]:flex items-center justify-center bg-white/95 pt-2 pb-1 shrink-0">
          <div className="h-1.5 w-16 rounded-full bg-charcoal/15" />
        </div>

        {/* Sticky Mobile Top Header */}
        <header className="relative z-30 flex h-14 shrink-0 items-center justify-between border-b border-charcoal/7 bg-white/95 px-4 backdrop-blur-md">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-charcoal/8 bg-cream/60 text-charcoal-muted hover:text-forest transition-colors cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terracotta opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-terracotta ring-2 ring-white" />
                </span>
              )}
            </button>

            <Link
              to="/settings"
              aria-label="Profile"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-soft font-display text-sm font-semibold text-forest"
            >
              {(user?.name ?? 'M').slice(0, 1).toUpperCase()}
            </Link>
          </div>

          {notifOpen && (
            <>
              <div
                className="absolute inset-0 top-14 z-30 h-[100dvh]"
                onClick={() => setNotifOpen(false)}
                aria-hidden="true"
              />
              <div className="animate-fade-up absolute right-3 top-14 z-40 w-[calc(100%-1.5rem)] rounded-3xl border border-charcoal/10 bg-white p-3.5 shadow-2xl">
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <h3 className="text-base font-medium text-charcoal">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-forest hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="py-6 text-center text-xs text-charcoal-muted">
                      All caught up! Your garden is peaceful.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id)
                          setNotifOpen(false)
                          if (n.plantId) navigate(`/garden/${n.plantId}`)
                        }}
                        className={cn(
                          'w-full rounded-2xl p-2.5 text-left transition-colors cursor-pointer',
                          n.read
                            ? 'bg-cream/60 hover:bg-cream'
                            : 'bg-sage-soft/55 hover:bg-sage-soft',
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-charcoal">{n.title}</p>
                          {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-forest" />}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-charcoal-muted">
                          {n.message}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </header>

        {/* Scrollable 9:16 Screen Content */}
        <main className="phone-scroll px-3.5 py-4">
          <Outlet />
        </main>

        {/* Sticky Bottom Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="relative z-30 shrink-0 border-t border-charcoal/10 bg-white/95 backdrop-blur-md px-1.5 pt-1.5 pb-safe"
        >
          <div className="grid grid-cols-5 gap-0.5">
            {bottomNav.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold transition-colors',
                    isActive ? 'text-forest' : 'text-charcoal-muted',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'flex h-7 w-10 items-center justify-center rounded-xl transition-colors',
                        isActive ? 'bg-sage-soft text-forest' : 'text-charcoal-muted',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="truncate max-w-full">{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        <Toast />
      </div>
    </div>
  )
}
