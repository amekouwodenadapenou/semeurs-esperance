import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useNavigate } from '@tanstack/react-router'
import { supabase } from '~/lib/supabase'

type AdminState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'forbidden'; session: Session }
  | { status: 'ready'; session: Session }

const Ctx = createContext<AdminState>({ status: 'loading' })
export const useAdminSession = () => useContext(Ctx)

/** Renvoie la session (garantie dans l'espace admin connecté). */
export function useSession(): Session {
  const s = useAdminSession()
  if (s.status !== 'ready') throw new Error('Session administrateur requise')
  return s.session
}

/** Suit la session Supabase et vérifie que l'utilisateur est administrateur. */
export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminState>({ status: 'loading' })
  const navigate = useNavigate()

  useEffect(() => {
    if (!supabase) return
    const sb = supabase
    let cancelled = false

    async function evaluate(session: Session | null) {
      if (!session) return !cancelled && setState({ status: 'signedOut' })
      const { data } = await sb.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle()
      if (!cancelled) setState(data ? { status: 'ready', session } : { status: 'forbidden', session })
    }

    sb.auth.getSession().then(({ data }) => evaluate(data.session))
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') navigate({ to: '/admin/mot-de-passe' })
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'PASSWORD_RECOVERY') evaluate(session)
      else if (event === 'TOKEN_REFRESHED' && session)
        setState((s) => (s.status === 'ready' ? { status: 'ready', session } : s))
    })
    return () => { cancelled = true; sub.subscription.unsubscribe() }
  }, [navigate])

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}
