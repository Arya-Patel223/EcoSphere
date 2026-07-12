import { supabase } from './supabase'

// Typed wrappers using 'as any' to work around Supabase generic inference issues with joins
export const db = supabase
