import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseConfig } from '../types';

let supabaseInstance: SupabaseClient | null = null;
let currentConfig: SupabaseConfig | null = null;

export const getSupabaseClient = (config: SupabaseConfig): SupabaseClient => {
  if (
    !supabaseInstance || 
    !currentConfig || 
    currentConfig.url !== config.url || 
    currentConfig.key !== config.key
  ) {
    supabaseInstance = createClient(config.url, config.key);
    currentConfig = config;
  }
  return supabaseInstance;
};

// Helper to check if we have valid looking configs
export const isValidConfig = (config: SupabaseConfig): boolean => {
  return config.url.length > 0 && config.key.length > 0 && config.url.startsWith('http');
};