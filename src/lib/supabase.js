import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Si faltan las variables, la app avisa en pantalla en vez de romperse.
export const hayBackend = Boolean(url && anonKey)

export const supabase = hayBackend ? createClient(url, anonKey) : null
