import { createClient } from '@supabase/supabase-js'

// Using Vite syntax (import.meta.env). If you are using Create React App, 
// change these to process.env.REACT_APP_SUPABASE_URL etc.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)