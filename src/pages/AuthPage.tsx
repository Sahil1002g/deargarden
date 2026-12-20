import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/common/Button'
import { Logo } from '@/components/common/Logo'
import { PLANT_IMAGES } from '@/data/mockData'
import { useGardenStore } from '@/store/useGardenStore'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const signupSchema = loginSchema.extend({
  name: z.string().min(2, 'Please tell us your name'),
  location: z.string().optional(),
})

type AuthMode = 'login' | 'signup' | 'forgot'

export function AuthPage({ initialMode = 'login' }: { initialMode?: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [resetSent, setResetSent] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const login = useGardenStore((s) => s.login)
  const signup = useGardenStore((s) => s.signup)
  const navigate = useNavigate()

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'maya@deargarden.app', password: 'password123' },
  })

  const signupForm = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '', location: '' },
  })

  const onLogin = (data: z.infer<typeof loginSchema>) => {
    login(data.email)
    navigate('/')
  }

  const onSignup = (data: z.infer<typeof signupSchema>) => {
    signup(data.name, data.email, data.location)
    navigate('/')
  }

  return (
    <div className="phone-stage">
      <div className="phone-frame">
        <div className="phone-scroll">
          {/* Botanical Mobile Hero */}
          <div className="relative flex h-56 flex-col justify-between overflow-hidden bg-forest p-5 text-white">
            <img
              src={PLANT_IMAGES.monstera}
              alt="Lush green indoor Monstera leaves"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-dark via-forest/65 to-forest/30" />

            <div className="relative z-10 inline-flex w-fit items-center rounded-2xl bg-white/15 px-3 py-1.5 backdrop-blur-sm">
              <Logo className="[&_span]:text-white" />
            </div>

            <div className="relative z-10">
              <h1 className="text-2xl font-medium leading-tight">
                Cultivate calmer, happier plants every day.
              </h1>
              <p className="mt-1.5 text-xs text-white/80">
                Smart watering · AI assistant · Offline localStorage
              </p>
            </div>
          </div>

          <div className="p-4">
            <div className="card-surface p-5">
              {mode === 'login' && (
                <>
                  <h2 className="text-2xl font-medium text-charcoal">Welcome back</h2>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    Sign in to check on your garden and today&apos;s care tasks.
                  </p>

                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="mt-5 space-y-3.5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-charcoal">Email</label>
                      <input
                        type="email"
                        {...loginForm.register('email')}
                        className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                      />
                      {loginForm.formState.errors.email && (
                        <p className="mt-1 text-[11px] text-terracotta">
                          {loginForm.formState.errors.email.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label className="text-xs font-semibold text-charcoal">Password</label>
                        <button
                          type="button"
                          onClick={() => {
                            setResetSent(false)
                            setMode('forgot')
                          }}
                          className="text-[11px] font-semibold text-forest hover:underline cursor-pointer"
                        >
                          Forgot?
                        </button>
                      </div>
                      <input
                        type="password"
                        {...loginForm.register('password')}
                        className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>

                    <Button type="submit" size="lg" className="w-full mt-1">
                      Enter my garden
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>

                  <p className="mt-5 text-center text-xs text-charcoal-muted">
                    New to DearGarden?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('signup')}
                      className="font-semibold text-forest hover:underline cursor-pointer"
                    >
                      Create account
                    </button>
                  </p>
                </>
              )}

              {mode === 'signup' && (
                <>
                  <h2 className="text-2xl font-medium text-charcoal">Plant your roots</h2>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    Create your DearGarden profile stored locally on your device.
                  </p>

                  <form onSubmit={signupForm.handleSubmit(onSignup)} className="mt-5 space-y-3">
                    <input
                      type="text"
                      placeholder="Full name"
                      {...signupForm.register('name')}
                      className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      {...signupForm.register('email')}
                      className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                    />
                    <input
                      type="password"
                      placeholder="Password (min 6 chars)"
                      {...signupForm.register('password')}
                      className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="City / climate (optional)"
                      {...signupForm.register('location')}
                      className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                    />
                    <Button type="submit" size="lg" className="w-full mt-1">
                      Start my garden
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>

                  <p className="mt-4 text-center text-xs text-charcoal-muted">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="font-semibold text-forest hover:underline cursor-pointer"
                    >
                      Sign in
                    </button>
                  </p>
                </>
              )}

              {mode === 'forgot' && (
                <>
                  <h2 className="text-2xl font-medium text-charcoal">Reset password</h2>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    Enter your email for a demo reset confirmation.
                  </p>
                  {resetSent ? (
                    <div className="mt-5 rounded-2xl bg-sage-soft p-3.5 text-xs text-forest flex items-start gap-2.5">
                      <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                      <p>Reset flow triggered for {forgotEmail || 'your account'}.</p>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        setResetSent(true)
                      }}
                      className="mt-5 space-y-3"
                    >
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-10.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                      />
                      <Button type="submit" size="lg" className="w-full">
                        Send reset link
                      </Button>
                    </form>
                  )}
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="mt-4 w-full text-center text-xs font-semibold text-forest hover:underline cursor-pointer"
                  >
                    Back to sign in
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
