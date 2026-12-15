import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Primary Cars & Products Database
const SUPABASE_URL = "https://ccsfhblxkmyqdqqcgitt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjc2ZoYmx4a215cWRxcWNnaXR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI2MzAzMjAsImV4cCI6MjA3ODIwNjMyMH0.RaeiO3GheEdNZNT6iA_DfiIg5RvGh_HLrlr9YfNg6vA";

// New Auth Database
const NEW_SUPABASE_URL = "https://reapfdutnxvymfieqnxh.supabase.co";
const NEW_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_mgws32kd-KRH5iZPqWjh3Q_Vf119EmV";

// Primary Cars Database Client (Used across Home, Market, Catalogue, Details)
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
});

// New Auth Database Client (Used for Login & Registration on Auth page)
export const authSupabase = createClient(NEW_SUPABASE_URL, NEW_SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
});
