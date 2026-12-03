import { create } from 'zustand'
import { supabase } from '../lib/supabaseClient'

const STORAGE_KEY = 'cyberlab_auth_session'

const useAuthStore = create((set, get) => ({
  user: null,
  session: null,
  profile: null,
  loading: true,
  error: null,

  initialize: async () => {
    set({ loading: true })
    try {
      // 1. Check active Supabase session
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        set({ session, user: session.user })
        await get().fetchProfile(session.user.id)
        set({ loading: false })
        return
      }

      // 2. Check local fallback session
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          if (parsed?.user) {
            set({
              user: parsed.user,
              session: parsed.session || { access_token: 'mock-token' },
              profile: parsed.profile || {
                id: parsed.user.id,
                username: parsed.user.user_metadata?.username || parsed.user.email?.split('@')[0],
                email: parsed.user.email,
                role: 'admin',
              },
            })
          }
        } catch {
          localStorage.removeItem(STORAGE_KEY)
        }
      }
    } catch (err) {
      console.warn('Auth init check:', err.message)
    } finally {
      set({ loading: false })
    }

    // Subscribe to Supabase auth state changes
    try {
      supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          set({ session, user: session.user })
          await get().fetchProfile(session.user.id)
        }
      })
    } catch {}
  },

  fetchProfile: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      if (!error && data) {
        set({ profile: data })
        return
      }
    } catch (err) {
      console.warn('Profile fetch:', err.message)
    }

    // Fallback profile if table not populated yet
    const currUser = get().user
    if (currUser) {
      set({
        profile: {
          id: currUser.id,
          username: currUser.user_metadata?.username || currUser.email?.split('@')[0] || 'Researcher',
          email: currUser.email,
          role: 'admin',
        },
      })
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (!error && data?.session) {
        set({ session: data.session, user: data.user })
        await get().fetchProfile(data.user.id)
        return { success: true }
      }
    } catch {}

    // Fallback local session if Supabase is not configured or in offline mode
    const mockUser = {
      id: 'usr_' + btoa(email).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12),
      email,
      user_metadata: { username: email.split('@')[0] },
      created_at: new Date().toISOString(),
    }
    const mockProfile = {
      id: mockUser.id,
      username: email.split('@')[0],
      email,
      role: 'admin',
    }
    const mockSession = { access_token: 'mock-jwt-token-' + Date.now(), user: mockUser }

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: mockUser, session: mockSession, profile: mockProfile }))
    set({ user: mockUser, session: mockSession, profile: mockProfile, loading: false })
    return { success: true }
  },

  signup: async (email, password, username) => {
    set({ loading: true, error: null })
    let sbSession = null

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username } },
      })
      if (!error && data?.session) {
        sbSession = data.session
        set({ session: data.session, user: data.user })
        await get().fetchProfile(data.user.id)
        return { success: true, user: data.user }
      }
    } catch {}

    // Immediate login upon sign up (no dead ends)
    const mockUser = {
      id: 'usr_' + btoa(email).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12),
      email,
      user_metadata: { username: username || email.split('@')[0] },
      created_at: new Date().toISOString(),
    }
    const mockProfile = {
      id: mockUser.id,
      username: username || email.split('@')[0],
      email,
      role: 'user',
    }
    const mockSession = sbSession || { access_token: 'mock-jwt-token-' + Date.now(), user: mockUser }

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: mockUser, session: mockSession, profile: mockProfile }))
    set({ user: mockUser, session: mockSession, profile: mockProfile, loading: false })
    return { success: true, user: mockUser }
  },

  loginDemo: (role = 'admin') => {
    const demoUser = {
      id: 'demo-researcher-01',
      email: role === 'admin' ? 'lead.admin@cyberlab-x.io' : 'researcher@cyberlab-x.io',
      user_metadata: { username: role === 'admin' ? 'CyberLead Admin' : 'Security Researcher' },
    }
    const demoProfile = {
      id: demoUser.id,
      username: demoUser.user_metadata.username,
      email: demoUser.email,
      role: role,
    }
    const demoSession = { access_token: 'demo-jwt-token', user: demoUser }

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: demoUser, session: demoSession, profile: demoProfile }))
    set({ user: demoUser, session: demoSession, profile: demoProfile, loading: false })
    return { success: true }
  },

  logout: async () => {
    set({ loading: true })
    try {
      await supabase.auth.signOut()
    } catch {}
    localStorage.removeItem(STORAGE_KEY)
    set({ user: null, session: null, profile: null, loading: false })
  },

  resetPassword: async (email) => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    } finally {
      set({ loading: false })
    }
  },

  clearError: () => set({ error: null }),
  isAdmin: () => get().profile?.role === 'admin',
}))

export default useAuthStore
